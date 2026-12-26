// import { Share } from "node:stream/iter"
import { useState } from "react"
import { Button } from "./components/ui/Button"
import { PlusIcon } from "./icons/PlusIcon"
import { ShareIcon } from "./icons/ShareIcon"
// import { Card } from "./cards/Card"
import { Card } from "./cards/Card"
import { CreateContentModal } from "./components/ui/CreateContentModal"
import { SideBar } from "./components/ui/sideBar"
// import { SignUp } from "./pages/SignUp"

function App() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  return (
    <div>
        <SideBar />
        <div className="min-h-screen p-4 ml-69 bg-gray-100">
          <CreateContentModal open={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
          <div className="flex gap-4 justify-end">
            <Button variant="primary" size="md" text="Add content" onClick={() => setIsCreateModalOpen(true)} startIcon={<PlusIcon />} />
            <Button variant="secondary" size="md" text="share brain" onClick={() => { }} startIcon={<ShareIcon />} />
          </div>
          <div className="flex gap-4">
            <Card title="first tweet" link="https://x.com/SinghCod3r/status/2136493385213182250" type="X" />
            <Card title="first video" link="https://www.youtube.com/watch?v=wcudhZorXmo" type="youtube" />
          </div>
        </div>
        {/* <SignUp/> */}
    </div>
  )
}

export default App
