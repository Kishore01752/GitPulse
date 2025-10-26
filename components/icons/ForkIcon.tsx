
import React from 'react';

const ForkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75c-1.81 0-3.53.46-5.02 1.284A5.966 5.966 0 004.5 12v3.75a5.966 5.966 0 002.48 4.966A11.95 11.95 0 0012 21.75a11.95 11.95 0 005.02-1.75 5.966 5.966 0 002.48-4.966V12a5.966 5.966 0 00-2.48-4.966A11.952 11.952 0 0012 6.75zM12 6.75v15m0-15V4.5m0 2.25v-2.25" />
    </svg>
);

export default ForkIcon;
