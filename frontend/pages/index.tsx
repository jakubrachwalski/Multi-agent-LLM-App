// frontend/pages/index.tsx
import Head from 'next/head';
// Removed useState, as it's now handled by the hook
import InputSection from "../components/InputSection";
import { EventLog } from "../components/EventLog";
import { FinalOutput } from "../components/FinalOutput";
import { useCrewOutput } from "../hooks/useCrewOutput"; // New import for the hook

export const FinalOutput: React.FC<FinalOutputProps> = ({
  businessareaInfoList,
}) => {
  // Keep this log:
  console.log("FinalOutput received businessareaInfoList:", businessareaInfoList);

  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-lg font-semibold my-2">Links to Blog Articles and Youtube Videos</h2>
      <div className="flex-grow overflow-auto border-2 border-gray-300 p-2">
        {businessareaInfoList.length === 0 ? (
          <p>No output yet.</p>
        ) : (
          // ADD THIS LINE:
          console.log("FinalOutput - Mapping over items. First item:", businessareaInfoList[0]),
          businessareaInfoList.map((businessarea, index) => (
            // ADD THIS LINE:
            console.log("FinalOutput - Rendering item:", businessarea),
            <div key={index} className="mb-4">
              <div className="ml-4">
                <p>
                  <strong>Technology:</strong>{" "}
                  {capitalizeFirstLetter(businessarea.technology)}
                </p>
                <p>
                  <strong>Business Area:</strong>{" "}
                  {capitalizeFirstLetter(businessarea.businessarea)}
                </p>
                <div>
                  <strong>Blog Articles URLs:</strong>
                  <ul>
                    {businessarea.blog_articles_urls && businessarea.blog_articles_urls.length > 0 ? (
                      businessarea.blog_articles_urls.map((url, urlIndex) => (
                        <li key={urlIndex}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-green-500 underline"
                          >
                            {url}
                          </a>
                        </li>
                      ))
                    ) : (
                      <li>None</li>
                    )}
                  </ul>
                </div>
                <div>
                  <strong>YouTube Videos:</strong>
                  <ul>
                    {businessarea.youtube_videos_urls && businessarea.youtube_videos_urls.length > 0 ? (
                      businessarea.youtube_videos_urls.map(
                        (video, videoIndex) => (
                          <li key={videoIndex}>
                            <a
                              href={video.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-500 underline"
                            >
                              {video.name}
                            </a>
                          </li>
                        )
                      )
                    ) : (
                      <li>None</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default function Home() {
  // Initialize the custom hook
  const crewOutput = useCrewOutput();

  console.log("Home component - crewOutput.businessareaInfoList:", crewOutput.businessareaInfoList);


  // REMOVE OR COMMENT OUT THIS handleStartClick FUNCTION
  // const handleStartClick = () => {
  //   console.log("Starting crew with:", technologies, businessareas);
  //   // Here you would typically call your backend API
  //   // For demonstration, let's simulate some output
  //   setCrewOutput({
  //       businessareas: [
  //           {
  //               technology: "Generative AI",
  //               businessarea: "Marketing",
  //               blog_articles_urls: ["http://example.com/blog1", "http://example.com/blog2"],
  //               youtube_videos_urls: [{name: "Video 1", url: "http://youtube.com/vid1"}]
  //           }
  //       ]
  //   });
  //   setEvents([
  //       { timestamp: new Date().toISOString(), data: "Crew started (simulated)" },
  //       { timestamp: new Date().toISOString(), data: "Task 1 completed (simulated)" }
  //   ]);
  // };

  return (
    <>
      <Head>
        <title>Multi-Agent LLM App</title>
        <meta name="description" content="A multi-agent LLM application for research." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="bg-white min-h-screen text-black">
        <div className="flex flex-col">
          {/* Input sections in one row */}
          <div className="flex w-full">
            <div className="w-1/2 p-4">
              <InputSection
                title="Technologies"
                placeholder="Example: Generative AI"
                data={crewOutput.technologies} // Data from hook
                setData={crewOutput.setTechnologies} // Setter from hook
              />
            </div>
            <div className="w-1/2 p-4">
              <InputSection
                title="Business Areas"
                placeholder="Example: Customer Service"
                data={crewOutput.businessareas} // Data from hook
                setData={crewOutput.setBusinessareas} // Setter from hook
              />
            </div>
          </div>

          {/* Output section and event log in a single column below */}
          <div className="flex flex-col w-full p-4">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={() => {
                  console.log("Start button clicked!"); // <--- ADD THIS LINE
                  crewOutput.startOutput();
                }}
                className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded text-sm"
                disabled={crewOutput.running}
              >
                {crewOutput.running ? "Running..." : "Start"}
              </button>
            </div>
            {/* Render FinalOutput and EventLog */}
            <div className="flex w-full">
                <div className="w-1/2 p-4">
                    <FinalOutput businessareaInfoList={crewOutput.businessareaInfoList} />
                </div>
                <div className="w-1/2 p-4">
                    <EventLog events={crewOutput.events} />
                </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}