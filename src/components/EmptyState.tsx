const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-white/70 p-10 text-center text-slate-600 shadow-soft-lg dark:bg-slate-900/70 dark:text-slate-300">
      <svg
        aria-hidden="true"
        className="h-16 w-16 text-primary-400/80"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 64 64"
      >
        <circle cx="32" cy="32" r="20" />
        <path d="M32 12V6m0 52v-6M52 32h6M6 32h6m9-11-4.5-4.5M53.5 53.5 49 49M49 19l4.5-4.5M15.5 49 11 53.5" />
        <path d="M42 33a10 10 0 0 0-20 0" strokeLinecap="round" />
      </svg>
      <h2 className="mt-4 text-xl font-semibold text-slate-800 dark:text-white">
        Sẵn sàng để khám phá thời tiết
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300/80">
        Nhập tên thành phố hoặc dùng vị trí hiện tại để xem thông tin chi tiết và dự báo 5 ngày.
      </p>
    </div>
  )
}

export default EmptyState
