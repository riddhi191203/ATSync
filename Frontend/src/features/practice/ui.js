export const panel = "rounded-2xl border border-slate-800 bg-[#0f172a] p-6"
export const field = "w-full rounded-xl border border-slate-700 bg-[#020617] px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500"
export const primary = "cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-wait disabled:opacity-60"
export const message = (error) => error.response?.data?.message || "Something went wrong. Please try again."
