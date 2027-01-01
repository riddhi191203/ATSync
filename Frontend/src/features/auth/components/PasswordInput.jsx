import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { field } from "../../../ui/styles"

const PasswordInput = (props) => {
    const [visible, setVisible] = useState(false)

    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={`pr-10 ${field}`} />
            <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-muted transition-colors hover:text-fg"
            >
                {visible ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
            </button>
        </div>
    )
}

export default PasswordInput
