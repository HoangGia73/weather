const LoadingState = () => {
  return (
    <div className="flex items-center justify-center gap-3 rounded-3xl bg-white/70 p-6 shadow-soft-lg backdrop-blur dark:bg-slate-900/70">
      <svg
        className="h-6 w-6 animate-spin text-primary-500 dark:text-primary-300"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          d="M21 12a9 9 0 1 1-9-9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
        Đang lấy dữ liệu dự báo mới nhất...
      </span>
    </div>
  )
}

export default LoadingState
