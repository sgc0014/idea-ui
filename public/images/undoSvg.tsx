const UndoSvg = ({ width = 32, height = 32, ...props }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M8.5 11.8359V16.8359H13.5" stroke="#111827" stroke-width="1.6625" stroke-linecap="round" stroke-linejoin="round" />
      <path
        d="M23.5 20.1641C23.5 18.1749 22.7098 16.2673 21.3033 14.8608C19.8968 13.4542 17.9891 12.6641 16 12.6641C14.1543 12.6659 12.374 13.3484 11 14.5807L8.5 16.8307"
        stroke="#111827"
        stroke-width="1.66667"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
};

export default UndoSvg;
