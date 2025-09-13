
import React from 'react';
import type { Issue, GeoLocation } from '../types';
import { Priority, Status } from '../types';
import { LocationIcon, ArrowUpIcon } from './icons';

interface IssueCardProps {
    issue: Issue;
    onPriorityVote: (issueId: string) => void;
}

const getPriorityPillClasses = (priority: Priority) => {
    switch (priority) {
        case Priority.HIGH: return 'bg-red-500 text-red-100';
        case Priority.MEDIUM: return 'bg-yellow-500 text-yellow-100';
        case Priority.LOW: return 'bg-green-500 text-green-100';
        default: return 'bg-gray-500 text-gray-100';
    }
};

const getStatusPillClasses = (status: Status) => {
    switch (status) {
        case Status.RESOLVED: return 'bg-blue-500 text-blue-100';
        case Status.IN_PROGRESS: return 'bg-indigo-500 text-indigo-100';
        case Status.REPORTED: return 'bg-gray-500 text-gray-100';
        default: return 'bg-gray-600 text-gray-100';
    }
};

const LocationDisplay: React.FC<{ location?: GeoLocation }> = ({ location }) => {
    if (!location) return null;
    return (
        <div className="flex items-center text-sm text-gray-400 mt-2">
            <LocationIcon className="w-4 h-4 mr-1" />
            <span>{location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</span>
        </div>
    );
};


const IssueCard: React.FC<IssueCardProps> = ({ issue, onPriorityVote }) => {
    return (
        <div className="bg-dark-card rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
            {issue.mediaFiles.length > 0 && issue.mediaFiles[0].type === 'image' && (
                <img src={issue.mediaFiles[0].previewUrl} alt={issue.description} className="w-full h-48 object-cover" />
            )}
             {issue.mediaFiles.length > 0 && issue.mediaFiles[0].type === 'video' && (
                <video src={issue.mediaFiles[0].previewUrl} controls className="w-full h-48 object-cover bg-black" />
            )}
            <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-semibold text-brand-light">{issue.category}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${getStatusPillClasses(issue.status)}`}>{issue.status}</span>
                </div>
                <p className="text-gray-300 my-4 text-base leading-relaxed">{issue.description}</p>
                <div className="text-sm text-gray-400 mb-4">
                    <p className="font-semibold">{issue.address}</p>
                    {issue.landmark && <p>Landmark: {issue.landmark}</p>}
                    <LocationDisplay location={issue.location} />
                </div>
                 {issue.audioNoteUrl && (
                    <div className="my-4">
                        <audio controls src={issue.audioNoteUrl} className="w-full h-10">
                            Your browser does not support the audio element.
                        </audio>
                    </div>
                )}
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-dark-border">
                     <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${getPriorityPillClasses(issue.priority)}`}>{issue.priority} Priority</span>
                    
                     <button 
                        onClick={() => onPriorityVote(issue.id)}
                        className="flex items-center gap-1.5 text-gray-300 bg-dark-border/50 hover:bg-dark-border px-3 py-1.5 rounded-full transition-colors group"
                        aria-label="Increase issue priority"
                    >
                        <ArrowUpIcon className="w-4 h-4 text-gray-400 group-hover:text-brand-light transition-colors" />
                        <span className="font-bold text-xs">{issue.priorityVotes}</span>
                    </button>

                    <div className="text-right text-xs text-gray-500">
                        <p>Reported by: {issue.reportedBy}</p>
                        <p>{issue.reportedAt.toLocaleDateString()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssueCard;
