import { useState } from 'react';
import MeetingUpload from './components/MeetingUpload';
import MeetingList from './components/MeetingList';
import MeetingDetail from './components/MeetingDetail';
import type { MeetingResponse } from './services/api';

function App() {
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingResponse | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleMeetingCreated = (meeting: MeetingResponse) => {
    // Refresh the meeting list
    setRefreshTrigger((prev) => prev + 1);
    // Optionally show the newly created meeting
    setSelectedMeeting(meeting);
  };

  const handleMeetingSelect = (meeting: MeetingResponse) => {
    setSelectedMeeting(meeting);
  };

  const handleCloseDetail = () => {
    setSelectedMeeting(null);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">AI Meeting Dashboard</h1>
          <p className="text-gray-600 mt-1">Upload meeting notes and get AI-powered summaries</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div>
            <MeetingUpload onMeetingCreated={handleMeetingCreated} />
            <MeetingList 
              onMeetingSelect={handleMeetingSelect}
              refreshTrigger={refreshTrigger}
            />
          </div>

          {/* Right Column - Meeting Detail */}
          <div>
            {selectedMeeting ? (
              <MeetingDetail 
                meeting={selectedMeeting} 
                onClose={handleCloseDetail}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-center py-12 text-gray-500">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <h3 className="mt-4 text-lg font-medium text-gray-900">Select a meeting</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Click on a meeting from the list to view its details, summary, action items, and key decisions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
