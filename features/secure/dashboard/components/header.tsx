import { Settings } from 'lucide-react'

export function Header() {

    return <>
        <div className="">
            <div className="flex justify-between items-center">
                <div className="text-2xl font-bold">Overview</div>
                <div className="flex gap-1.5 items-center">
                    {/* <div className=''>
                        <Settings width={20} height={20} />
                    </div> */}
                    {/* <div className="mx-auto w-10 h-10 rounded-full border border-white/10 flex items-center justify-center relative overflow-hidden">
                        <span className="text-lg font-bold bg-clip-text text-transparent bg-linear-to-b from-white to-white/70">U</span>
                        <div className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent opacity-50" />
                    </div> */}
                </div>
            </div>
        </div>
    </>
}