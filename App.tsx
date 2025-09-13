
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { User, Issue, GeoLocation, MediaFile } from './types';
import { Priority, Status, IssueCategory } from './types';
import Header from './components/Header';
import IssueCard from './components/IssueCard';
import Spinner from './components/Spinner';
import { LocationIcon, MicrophoneIcon, StopIcon, TrashIcon, CameraIcon } from './components/icons';

// --- MOCK DATA ---
const MOCK_USER_WITH_PASSWORD: User = {
    id: 'user-123',
    name: 'Demo User',
    username: 'demouser',
    phone: '123-456-7890',
    email: 'demo@sync.app',
    address: '123 Main St, Civic Center',
    password: 'password123',
    profilePicUrl: `https://api.dicebear.com/8.x/initials/svg?seed=Demo%20User`,
};

const MOCK_ISSUES: Issue[] = [
    {
        id: 'issue-1',
        category: IssueCategory.ROAD_MAINTENANCE,
        description: 'Large pothole on the main street causing traffic issues. It has been there for over 2 weeks.',
        address: '123 Main St, Civic Center',
        location: { latitude: 34.0522, longitude: -118.2437 },
        priority: Priority.HIGH,
        mediaFiles: [{ file: new File([], 'pothole.jpg'), previewUrl: 'https://picsum.photos/seed/pothole/600/400', type: 'image' }],
        status: Status.REPORTED,
        reportedAt: new Date(Date.now() - 86400000 * 3),
        reportedBy: 'Demo User',
        priorityVotes: 27,
    },
    {
        id: 'issue-2',
        category: IssueCategory.WASTE_MANAGEMENT,
        description: 'Public dustbin near the park is overflowing. Needs immediate cleaning.',
        address: '456 Park Ave, Green Valley',
        priority: Priority.MEDIUM,
        mediaFiles: [{ file: new File([], 'trash.jpg'), previewUrl: 'https://picsum.photos/seed/trash/600/400', type: 'image' }],
        status: Status.IN_PROGRESS,
        reportedAt: new Date(Date.now() - 86400000),
        reportedBy: 'John Smith',
        priorityVotes: 15,
    }
];


// --- PAGE COMPONENTS ---

const AuthPage: React.FC<{ onLogin: (email: string, pass: string) => boolean; onSignUp: (user: User) => boolean }> = ({ onLogin, onSignUp }) => {
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

    // Login State
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Signup State
    const [signUpName, setSignUpName] = useState('');
    const [signUpUsername, setSignUpUsername] = useState('');
    const [signUpPhone, setSignUpPhone] = useState('');
    const [signUpEmail, setSignUpEmail] = useState('');
    const [signUpAddress, setSignUpAddress] = useState('');
    const [signUpPassword, setSignUpPassword] = useState('');
    const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!onLogin(loginEmail, loginPassword)) {
            alert('Invalid credentials. Please try again.');
        }
    };
    
    const handleSignUpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (signUpPassword !== signUpConfirmPassword) {
            alert('Passwords do not match.');
            return;
        }
        const newUser: User = {
            id: `user-${Date.now()}`,
            name: signUpName,
            username: signUpUsername,
            phone: signUpPhone,
            email: signUpEmail,
            address: signUpAddress,
            password: signUpPassword,
            profilePicUrl: `https://api.dicebear.com/8.x/initials/svg?seed=${signUpName.split(' ').join('%20')}`,
        };
        if(!onSignUp(newUser)) {
            alert('A user with this email already exists.');
        }
    };

    const inputClasses = "w-full bg-dark-card border border-dark-border rounded-lg py-2 px-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-primary";

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark-bg p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold text-brand-light mb-2">SYNC-Citizen</h1>
                    <p className="text-gray-300 text-lg">Your voice for a better community.</p>
                </div>

                <div className="bg-dark-card shadow-lg rounded-lg p-8">
                    <div className="flex border-b border-dark-border mb-6">
                        <button onClick={() => setAuthMode('login')} className={`w-1/2 py-3 font-semibold text-lg transition-colors ${authMode === 'login' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-400'}`}>Login</button>
                        <button onClick={() => setAuthMode('signup')} className={`w-1/2 py-3 font-semibold text-lg transition-colors ${authMode === 'signup' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-gray-400'}`}>Sign Up</button>
                    </div>

                    {authMode === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="login-email" className="block text-sm font-medium text-gray-300 mb-1">Email ID</label>
                                <input id="login-email" type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required className={inputClasses} />
                            </div>
                            <div>
                                <label htmlFor="login-password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                                <input id="login-password" type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required className={inputClasses} />
                            </div>
                            <button type="submit" className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg text-lg transition-transform duration-200 hover:scale-105">
                                Login
                            </button>
                        </form>
                    ) : (
                         <form onSubmit={handleSignUpSubmit} className="space-y-4">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                                    <input type="text" value={signUpName} onChange={e => setSignUpName(e.target.value)} required className={inputClasses} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
                                    <input type="text" value={signUpUsername} onChange={e => setSignUpUsername(e.target.value)} required className={inputClasses} />
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
                                <input type="tel" value={signUpPhone} onChange={e => setSignUpPhone(e.target.value)} required className={inputClasses} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Email ID</label>
                                <input type="email" value={signUpEmail} onChange={e => setSignUpEmail(e.target.value)} required className={inputClasses} />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                                <input type="text" value={signUpAddress} onChange={e => setSignUpAddress(e.target.value)} required className={inputClasses} />
                            </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                                    <input type="password" value={signUpPassword} onChange={e => setSignUpPassword(e.target.value)} required className={inputClasses} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Confirm Password</label>
                                    <input type="password" value={signUpConfirmPassword} onChange={e => setSignUpConfirmPassword(e.target.value)} required className={inputClasses} />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg text-lg transition-transform duration-200 hover:scale-105 mt-4">
                                Create Account
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

const HomePage: React.FC<{ issues: Issue[]; onPriorityVote: (issueId: string) => void; }> = ({ issues, onPriorityVote }) => {
    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-white mb-6">Community Issue Feed</h1>
            {issues.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {issues.map(issue => <IssueCard key={issue.id} issue={issue} onPriorityVote={onPriorityVote} />)}
                </div>
            ) : (
                 <p className="text-gray-400">No issues reported yet. Be the first!</p>
            )}
        </div>
    );
};

const ProfilePage: React.FC<{ user: User; issues: Issue[]; onLogout: () => void; onUpdateProfilePic: (url: string) => void; }> = ({ user, issues, onLogout, onUpdateProfilePic }) => {
    const userIssues = issues.filter(issue => issue.reportedBy === user.name);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleProfilePicChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            const newPicUrl = URL.createObjectURL(file);
            onUpdateProfilePic(newPicUrl);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-dark-card shadow-lg rounded-lg p-8 mb-8 flex flex-col md:flex-row items-center gap-8">
                <div className="relative group flex-shrink-0">
                    <img 
                        src={user.profilePicUrl ?? `https://api.dicebear.com/8.x/initials/svg?seed=${user.name}`} 
                        alt={user.name} 
                        className="w-32 h-32 rounded-full object-cover ring-4 ring-brand-secondary" 
                    />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Change profile picture"
                    >
                        <CameraIcon className="w-8 h-8"/>
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleProfilePicChange}
                        className="hidden"
                        accept="image/*"
                    />
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-3xl font-bold text-white">{user.name}</h1>
                     <p className="text-gray-400 text-lg">@{user.username}</p>
                    <div className="space-y-1 text-lg mt-4">
                        <p><span className="font-semibold text-gray-400">Email:</span> {user.email}</p>
                        <p><span className="font-semibold text-gray-400">Issues Reported:</span> {userIssues.length}</p>
                    </div>
                     <button onClick={onLogout} className="mt-6 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        Logout
                    </button>
                </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-6">My Reported Issues</h2>
            <div className="space-y-6">
                {userIssues.length > 0 ? userIssues.map(issue => <IssueCard key={issue.id} issue={issue} onPriorityVote={() => {}} />) : <p className="text-gray-400">You haven't reported any issues yet.</p>}
            </div>
        </div>
    );
};


const ReportIssuePage: React.FC<{ onAddIssue: (issue: Issue) => void; user: User }> = ({ onAddIssue, user }) => {
    const navigate = useNavigate();
    const [selectedCategory, setSelectedCategory] = useState<IssueCategory | null>(null);
    const [otherCategory, setOtherCategory] = useState('');
    const [description, setDescription] = useState('');
    const [address, setAddress] = useState('');
    const [landmark, setLandmark] = useState('');
    const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
    const [location, setLocation] = useState<GeoLocation | null>(null);
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    
    // Audio Recording State
    const [isRecording, setIsRecording] = useState(false);
    const [audioNote, setAudioNote] = useState<MediaFile | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const handleGetLocation = useCallback(() => {
        if (navigator.geolocation) {
            setIsFetchingLocation(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                    setIsFetchingLocation(false);
                },
                (error) => {
                    console.error(`Error getting location: ${error.message}`);
                    setIsFetchingLocation(false);
                }
            );
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    }, []);

    useEffect(() => {
        handleGetLocation();
    }, [handleGetLocation]);

    const handleStartRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };
            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const audioUrl = URL.createObjectURL(audioBlob);
                const audioFile = new File([audioBlob], "audio_note.wav", { type: 'audio/wav' });
                setAudioNote({ file: audioFile, previewUrl: audioUrl, type: 'audio' });
                audioChunksRef.current = [];
                stream.getTracks().forEach(track => track.stop());
            };
            audioChunksRef.current = [];
            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('Could not access microphone. Please ensure permissions are granted.');
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleMediaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const newFiles = Array.from(event.target.files).map(file => {
                 const type = file.type.startsWith('image/') ? 'image' : 'video';
                 return { file, previewUrl: URL.createObjectURL(file), type } as MediaFile;
            });
            setMediaFiles(prev => [...prev, ...newFiles]);
        }
    };

    const removeMediaFile = (index: number) => {
        setMediaFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalCategory = selectedCategory === IssueCategory.OTHER ? otherCategory : selectedCategory;

        if(!finalCategory || !description || !address) {
            alert("Please fill in the category, description, and address.");
            return;
        }
        
        const newIssue: Issue = {
            id: `issue-${Date.now()}`,
            category: finalCategory,
            description,
            address,
            landmark,
            priority: Priority.LOW, // Default priority
            mediaFiles,
            location: location ?? undefined,
            audioNoteUrl: audioNote?.previewUrl,
            status: Status.REPORTED,
            reportedAt: new Date(),
            reportedBy: user.name,
            priorityVotes: 0,
        };
        onAddIssue(newIssue);
        alert('Issue reported successfully!');
        navigate('/home');
    };

    const inputClasses = "w-full bg-dark-card border border-dark-border rounded-lg py-2 px-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-primary";

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-dark-card p-8 rounded-lg shadow-lg">
                <h1 className="text-3xl font-bold text-white mb-2">Report a New Issue</h1>
                <p className="text-gray-400 mb-6">Step 1: Choose a category for your issue.</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {Object.values(IssueCategory).map(cat => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`p-4 rounded-lg text-center font-semibold transition-all duration-200 transform hover:scale-105 ${selectedCategory === cat ? 'bg-brand-primary text-white ring-2 ring-brand-light' : 'bg-dark-border hover:bg-gray-600 text-gray-200'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {selectedCategory && (
                    <form onSubmit={handleSubmit} className="space-y-6 border-t border-dark-border pt-6 animate-[fadeIn_0.5s_ease-in-out]">
                        {selectedCategory === IssueCategory.OTHER && (
                             <div>
                                <label htmlFor="otherCategory" className="block text-sm font-medium text-gray-300 mb-1">Please specify the category</label>
                                <input type="text" id="otherCategory" value={otherCategory} onChange={e => setOtherCategory(e.target.value)} required className={inputClasses} placeholder="e.g., Public Park Maintenance"/>
                            </div>
                        )}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                            <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={4} required className={inputClasses}></textarea>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                                <input type="text" id="address" value={address} onChange={e => setAddress(e.target.value)} required className={inputClasses} />
                            </div>
                            <div>
                                <label htmlFor="landmark" className="block text-sm font-medium text-gray-300 mb-1">Landmark (Optional)</label>
                                <input type="text" id="landmark" value={landmark} onChange={e => setLandmark(e.target.value)} className={inputClasses} />
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Geo-location</label>
                            <div className="flex items-center gap-4 p-3 bg-dark-bg rounded-lg">
                                <LocationIcon className="w-6 h-6 text-brand-light flex-shrink-0" />
                                <div className="flex-grow">
                                    {isFetchingLocation ? (
                                        <div className="flex items-center gap-2">
                                            <Spinner className="w-4 h-4" />
                                            <p className="text-gray-400 italic">Fetching current location...</p>
                                        </div>
                                    ) : location ? (
                                        <p className="text-gray-200 font-mono">{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</p>
                                    ) : (
                                        <p className="text-red-400">Could not get location. Please grant permission and try again.</p>
                                    )}
                                </div>
                                <button type="button" onClick={handleGetLocation} disabled={isFetchingLocation} className="flex items-center justify-center bg-dark-border hover:bg-gray-600 text-white font-bold p-2 rounded-full transition-colors disabled:opacity-50" aria-label="Refresh location">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Audio Note (Optional)</label>
                             <div className="flex items-center gap-4">
                                {!isRecording && !audioNote && (
                                    <button type="button" onClick={handleStartRecording} className="flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                                       <MicrophoneIcon /> <span className="ml-2">Record Audio</span>
                                    </button>
                                )}
                                 {isRecording && (
                                    <button type="button" onClick={handleStopRecording} className="flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors animate-pulse">
                                        <StopIcon /> <span className="ml-2">Stop Recording</span>
                                    </button>
                                )}
                                 {audioNote && (
                                    <div className="flex items-center gap-2">
                                        <audio src={audioNote.previewUrl} controls className="h-10"/>
                                        <button type="button" onClick={() => setAudioNote(null)} className="p-2 text-gray-400 hover:text-white"><TrashIcon /></button>
                                    </div>
                                )}
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Upload Images/Videos</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dark-border border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    <div className="flex text-sm text-gray-600">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-dark-bg rounded-md font-medium text-brand-primary hover:text-brand-light focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-brand-primary">
                                            <span>Upload files</span>
                                            <input id="file-upload" name="file-upload" type="file" multiple accept="image/*,video/*" className="sr-only" onChange={handleMediaChange}/>
                                        </label>
                                        <p className="pl-1 text-gray-400">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB. MP4, MOV up to 50MB</p>
                                </div>
                            </div>
                            {mediaFiles.length > 0 && (
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {mediaFiles.map((media, index) => (
                                        <div key={index} className="relative group">
                                            {media.type === 'image' ? <img src={media.previewUrl} className="h-28 w-full object-cover rounded-md"/> : <video src={media.previewUrl} className="h-28 w-full object-cover rounded-md bg-black"/> }
                                            <button onClick={() => removeMediaFile(index)} className="absolute top-1 right-1 bg-black bg-opacity-60 rounded-full p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="pt-5">
                            <div className="flex justify-end">
                                <button type="submit" className="w-full md:w-auto bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform duration-200 hover:scale-105">
                                    Submit Report
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};


// --- APP CONTAINER ---

const App: React.FC = () => {
    const [users, setUsers] = useState<User[]>([MOCK_USER_WITH_PASSWORD]);
    const [user, setUser] = useState<User | null>(null);
    const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
    
    const handleLogin = (email: string, pass: string): boolean => {
        const foundUser = users.find(u => u.email === email && u.password === pass);
        if (foundUser) {
            const { password, ...userToSet } = foundUser;
            setUser(userToSet);
            return true;
        }
        return false;
    };

    const handleSignUp = (newUser: User): boolean => {
        const existingUser = users.find(u => u.email === newUser.email);
        if (existingUser) {
            return false;
        }
        setUsers(prev => [...prev, newUser]);
        const { password, ...userToSet } = newUser;
        setUser(userToSet);
        return true;
    }

    const handleLogout = () => {
        setUser(null);
    };

    const handleAddIssue = (newIssue: Issue) => {
        setIssues(prevIssues => [newIssue, ...prevIssues]);
    };
    
    const handlePriorityVote = (issueId: string) => {
        setIssues(prevIssues =>
            prevIssues.map(issue =>
                issue.id === issueId
                    ? { ...issue, priorityVotes: issue.priorityVotes + 1 }
                    : issue
            )
        );
    };

    const handleUpdateProfilePic = (newPicUrl: string) => {
        if (!user) return;
        const updatedUser = { ...user, profilePicUrl: newPicUrl };
        setUser(updatedUser);

        setUsers(prevUsers =>
            prevUsers.map(u =>
                u.id === user.id ? { ...u, profilePicUrl: newPicUrl } : u
            )
        );
    };


    const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
        const location = useLocation();
        if (!user) {
            return <Navigate to="/login" state={{ from: location }} replace />;
        }
        return children;
    };

    return (
        <HashRouter>
            <div className="min-h-screen">
                {user && <Header user={user} onLogout={handleLogout} />}
                <main className={user ? 'pb-16 md:pb-0' : ''}>
                    <Routes>
                        <Route path="/login" element={user ? <Navigate to="/home" /> : <AuthPage onLogin={handleLogin} onSignUp={handleSignUp} />} />
                        
                        <Route path="/home" element={<ProtectedRoute><HomePage issues={issues} onPriorityVote={handlePriorityVote} /></ProtectedRoute>} />
                        <Route path="/report" element={<ProtectedRoute><ReportIssuePage onAddIssue={handleAddIssue} user={user!} /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><ProfilePage user={user!} issues={issues} onLogout={handleLogout} onUpdateProfilePic={handleUpdateProfilePic} /></ProtectedRoute>} />

                        <Route path="*" element={<Navigate to={user ? "/home" : "/login"} replace />} />
                    </Routes>
                </main>
            </div>
        </HashRouter>
    );
}

export default App;
