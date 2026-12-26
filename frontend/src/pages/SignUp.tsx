import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

export function SignUp() {
    return <div className="h-screen w-screen bg-gray-600 flex justify-center items-center ">
        <div className="bg-gray-700 rounded border min-w-38 p-10 ">
            <Input placeholder="Username" />
            <Input placeholder="Password" />
            <div className="flex justify-center p-9 rounded-b-3xl">
                <Button variant="primary" text="SignUp" size="lg" loading={true}/>
            </div>
        </div>
    </div>
}