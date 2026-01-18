import type { MeetingResponse } from '../services/api';
import ActionItems from './ActionItems';

interface MeetingDetailProps {
  meeting: MeetingResponse;
  onClose: () => void;
}

export default function MeetingDetail({ meeting, onClose }: MeetingDetailProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {meeting.title || 'Untitled Meeting'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {formatDate(meeting.created_at)}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 focus:outline-none"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {meeting.summary && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Summary</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{meeting.summary}</p>
        </div>
      )}

      {meeting.action_items && meeting.action_items.length > 0 && (
        <ActionItems items={meeting.action_items} />
      )}

      {meeting.key_decisions && meeting.key_decisions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Key Decisions</h3>
          <ul className="space-y-2">
            {meeting.key_decisions.map((decision, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2 text-blue-600">•</span>
                <span className="text-gray-700">{decision}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Raw Notes</h3>
        <div className="bg-gray-50 p-4 rounded-md">
          <p className="text-gray-700 whitespace-pre-wrap text-sm">{meeting.raw_notes}</p>
        </div>
      </div>
    </div>
  );
}

