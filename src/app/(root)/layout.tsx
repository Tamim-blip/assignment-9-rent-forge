import Navbar from '@/components/shered/navBar';
import React from 'react';

const Layout = ({children}: {children: React.ReactNode}) => {
    return (
        <div>
            <Navbar></Navbar>
            <div>
                {children}
            </div>
        </div>
    );
};

export default Layout;