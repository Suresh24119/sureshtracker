export const getTimeOfDay = (): string => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    return 'Evening';
};

export const getGreeting = (name?: string): string => {
    const time = getTimeOfDay();
    return name ? `Good ${time}, ${name}` : `Good ${time}`;
};

export const getPromptForMode = (mode: string): string => {
    switch (mode) {
        case 'Market Visit': return 'Ready for your market visit?';
        case 'In Transit': return 'Stay safe on the road.';
        case 'Office': return 'Productive day at the office?';
        case 'On Break': return 'Enjoy your break!';
        default: return 'Have a great day!';
    }
};

export const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};
