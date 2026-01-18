import { useState, useEffect } from 'react';
import api from '../services/api';
import type { MeetingListResponse, MeetingResponse } from '../services/api';

interface MeetingListProps {
  onMeetingSelect: (meeting: MeetingResponse) => void;
  refreshTrigger?: number;
}

export default function MeetingList({ onMeetingSelect, refreshTrigger }: MeetingListProps) {
  const [meetings, setMeetings] = useState<MeetingListResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMeetings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getMeetings({
        search: searchQuery || undefined,
      });
      setMeetings(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load meetings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [searchQuery, refreshTrigger]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleMeetingClick = async (id: string) => {
    try {
      const meeting = await api.getMeeting(id);
      onMeetingSelect(meeting);
    } catch (err: any) {
      setError(err.message || 'Failed to load meeting details');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Meetings</h2>
        <button
          onClick={() => fetchMeetings()}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          Refresh
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search meetings..."
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading meetings...</div>
      ) : meetings.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          {searchQuery ? 'No meetings found matching your search.' : 'No meetings yet. Upload your first meeting notes!'}
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              onClick={() => handleMeetingClick(meeting.id)}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 hover:border-blue-300 cursor-pointer transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {meeting.title || 'Untitled Meeting'}
                  </h3>
                  {meeting.summary_preview && (
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {meeting.summary_preview}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">{formatDate(meeting.created_at)}</p>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400 ml-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

