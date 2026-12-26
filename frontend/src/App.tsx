// import { Share } from "node:stream/iter"
import { BrowserRouter , Routes , Route } from "react-router-dom"
import { SignUp } from "./pages/SignUp"
import { SignIn } from "./pages/SignIn"
import { DashBoard } from "./components/DashBoard"
import { SharedBrain } from "./pages/SharedBrain"
// import { SignUp } from "./pages/SignUp"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashBoard />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/brain/:shareLink" element={<SharedBrain />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
