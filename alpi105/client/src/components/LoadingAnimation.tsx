export default function LoadingAnimation() {
  return (
    <div className="flex items-center gap-1.5 py-2">
      <div className="w-2 h-2 bg-primary rounded-full animate-pulse [animation-delay:0ms]" />
      <div className="w-2 h-2 bg-primary rounded-full animate-pulse [animation-delay:150ms]" />
      <div className="w-2 h-2 bg-primary rounded-full animate-pulse [animation-delay:300ms]" />
    </div>
  );
}
