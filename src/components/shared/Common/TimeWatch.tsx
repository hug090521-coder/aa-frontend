interface TimeWatchProps {
    time: { seconds: number; minutes: number; hours: number };
  }
  
  const TimeWatch = ({ time }: TimeWatchProps) => {
    const formatNumber = (number: number): string => {
      return number.toString().padStart(2, '0');
    };
  
    return (
      <p className="text-[#1465FF] text-lg font-semibold">
        {formatNumber(time.hours)}:{formatNumber(time.minutes)}:{formatNumber(time.seconds)}
      </p>
    );
  };
  
  export default TimeWatch;