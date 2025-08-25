// frontend/hooks/useCrewOutput.tsx

import axios from "axios";
import { useEffect, useState, useRef } from "react"; // Keep useRef if you added it, or remove if you prefer the simpler useEffect
import toast from "react-hot-toast";

// ... (type definitions) ...

export const useCrewOutput = () => {
  // State
  const [running, setRunning] = useState<boolean>(false);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [businessareas, setBusinessareas] = useState<string[]>([]);
  const [events, setEvents] = useState<EventType[]>([]);
  const [businessareaInfoList, setBusinessareaInfoList] = useState<BusinessareaInfo[]>([]);
  const [currentInputId, setCurrentInputId] = useState<string | null>(null);

  // If you are using useRef for intervalId, keep this line:
  // const intervalRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    let intervalId: number | undefined; // Declare locally if not using useRef

    console.log("--- useEffect TRIGGERED ---");
    console.log("currentInputId in useEffect:", currentInputId);

    const fetchOutputStatus = async () => {
      console.log("fetchOutputStatus: Polling for inputId:", currentInputId);
      if (!currentInputId) {
        console.warn("fetchOutputStatus: currentInputId is null/empty, skipping API call.");
        return;
      }
      try {
        const response = await axios.get<{
          status: string;
          result: string; // <-- Expect result to be a string
          events: EventType[];
        }>(`http://localhost:3001/api/multiagent/${currentInputId}`);

        console.log("fetchOutputStatus: RAW API Response.data:", response.data);
        console.log("fetchOutputStatus: RAW API Response.data.result (STRING):", response.data.result); // Emphasize it's a string

        const { status, events: fetchedEvents, result } = response.data;

        setEvents(fetchedEvents);

        // --- CRITICAL CHANGE HERE ---
        let parsedResult: { businessareas: BusinessareaInfo[] } | null = null;
        if (typeof result === 'string' && result.trim() !== '') {
            try {
                // Attempt to parse the result string as JSON
                // Note: Your backend uses single quotes for keys, which is not strict JSON.
                // You might need a more robust JSON parser or ensure backend uses double quotes.
                // For now, let's assume it's valid JSON for parsing.
                // If backend uses single quotes, you might need to replace them:
                const validJsonString = result.replace(/'/g, '"');
                parsedResult = JSON.parse(validJsonString);
                console.log("fetchOutputStatus: Successfully PARSED result string:", parsedResult);
            } catch (parseError) {
                console.error("fetchOutputStatus: Failed to parse result string as JSON:", parseError, "Original string:", result);
                // If parsing fails, treat it as a plain string or error message
                parsedResult = null; // Ensure it's null if not valid JSON
            }
        }

        if (parsedResult && 'businessareas' in parsedResult && Array.isArray(parsedResult.businessareas)) {
            console.log("fetchOutputStatus: Result is valid object with businessareas array.");
            setBusinessareaInfoList(parsedResult.businessareas); // Use parsedResult
            console.log("fetchOutputStatus: businessareaInfoList SET TO:", parsedResult.businessareas);
        } else {
            console.warn("fetchOutputStatus: Parsed result is not an object with businessareas or parsing failed:", parsedResult);
            // Optionally, clear businessareaInfoList if previous data was present
            setBusinessareaInfoList([]);
        }


        if (status === "COMPLETE" || status === "ERROR") {
          console.log("fetchOutputStatus: Crew status is", status, ". Clearing interval.");
          if (intervalId) { // Or intervalRef.current if using useRef
            clearInterval(intervalId);
          }
          setRunning(false);
          toast.success(`Output ${status.toLowerCase()}.`);
        }
      } catch (error) {
        console.error("fetchOutputStatus: Error fetching output status for inputId:", currentInputId, error);
        if (intervalId) { // Or intervalRef.current if using useRef
          clearInterval(intervalId);
        }
        setRunning(false);
        toast.error("Failed to get output status.");
      }
    };

    if (currentInputId) {
      console.log("useEffect: currentInputId is NOT null/empty. Setting up interval.");
      // Clear any existing interval before setting a new one
      if (intervalId) { // Or intervalRef.current if using useRef
        clearInterval(intervalId);
      }
      intervalId = window.setInterval(fetchOutputStatus, 1000);
    } else {
        console.log("useEffect: currentInputId IS null/empty. No interval set.");
    }

    return () => {
      console.log("useEffect cleanup: Clearing interval:", intervalId); // Or intervalRef.current
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [currentInputId]);

  const startOutput = async () => {
    console.log("startOutput: Function called.");
    setEvents([]);
    setBusinessareaInfoList([]);
    setRunning(true);
    setCurrentInputId(null); // Force a change to null to trigger useEffect cleanup

    try {
      console.log("startOutput: Making POST request...");
      const response = await axios.post<{ input_id: string }>(
        "http://localhost:3001/api/multiagent",
        {
          technologies,
          businessareas,
        }
      );

      toast.success("Output started");
      console.log("startOutput: POST request successful. input_id:", response.data.input_id);
      setCurrentInputId(response.data.input_id);
    } catch (error) {
      toast.error("Failed to start output");
      console.error("startOutput: Error making POST request:", error);
      setCurrentInputId(null);
      setRunning(false);
    }
  };

  return {
    running,
    events,
    businessareaInfoList,
    technologies,
    setTechnologies,
    businessareas,
    setBusinessareas,
    startOutput,
  };
};