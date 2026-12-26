import { YoutubeIcon } from "../../icons/YoutubeIcon";
import { SideBarItem } from "./sideBarItem";
import { TwitterIcon } from "../../icons/TwitterIcon";
import { BrainIcon } from "../../icons/BrainIcon";


export function SideBar() {
    return <div className="h-screen bg-white border-r w-72 fixed left-0 top-0 pl-6">
        <div className="flex text-2xl pt-8 ">
            <div className="pr-3 flex items-center pl-1 text-purple-900">
                <BrainIcon />
            </div>
            Brainly
        </div>
        <div className="pt-4">
            <SideBarItem text="Youtube" icon={<YoutubeIcon />} />
            <SideBarItem text="Twitter" icon={<TwitterIcon />} />
        </div>
    </div>
}