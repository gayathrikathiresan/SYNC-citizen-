
import React from 'react';
import { NavLink } from 'react-router-dom';
import type { User } from '../types';
import { HomeIcon, ReportIcon, ProfileIcon, LogoutIcon } from './icons';

interface HeaderProps {
    user: User;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
    const navLinkClasses = "flex items-center px-3 py-2 text-gray-300 hover:bg-dark-border hover:text-white rounded-md transition-colors";
    const activeNavLinkClasses = "bg-brand-primary text-white";

    return (
        <header className="bg-dark-card shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <span className="font-bold text-2xl text-brand-light">SYNC-Citizen</span>
                    </div>
                    <nav className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-4">
                            <NavLink to="/home" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                                <HomeIcon className="w-5 h-5 mr-2" /> Home
                            </NavLink>
                            <NavLink to="/report" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                                <ReportIcon className="w-5 h-5 mr-2" /> Report Issue
                            </NavLink>
                            <NavLink to="/profile" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                                <ProfileIcon className="w-5 h-5 mr-2" /> Profile
                            </NavLink>
                        </div>
                    </nav>
                    <div className="hidden md:block">
                        <div className="ml-4 flex items-center md:ml-6">
                            <span className="text-gray-300 mr-4">Welcome, {user.name}</span>
                            <button onClick={onLogout} className="flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                                <LogoutIcon className="w-5 h-5 mr-2" /> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
             {/* Mobile Nav */}
            <nav className="md:hidden bg-dark-card border-t border-dark-border">
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex justify-around">
                     <NavLink to="/home" className={({ isActive }) => `flex flex-col items-center w-full py-2 rounded-md ${isActive ? 'text-brand-primary' : 'text-gray-300'}`}>
                        <HomeIcon className="w-6 h-6" /> <span className="text-xs">Home</span>
                    </NavLink>
                    <NavLink to="/report" className={({ isActive }) => `flex flex-col items-center w-full py-2 rounded-md ${isActive ? 'text-brand-primary' : 'text-gray-300'}`}>
                        <ReportIcon className="w-6 h-6" /> <span className="text-xs">Report</span>
                    </NavLink>
                    <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center w-full py-2 rounded-md ${isActive ? 'text-brand-primary' : 'text-gray-300'}`}>
                        <ProfileIcon className="w-6 h-6" /> <span className="text-xs">Profile</span>
                    </NavLink>
                </div>
            </nav>
        </header>
    );
};

export default Header;
