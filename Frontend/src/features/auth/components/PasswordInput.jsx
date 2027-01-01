import { useState } from "react"
import { field } from "../../../ui/styles"

const PasswordInput = (props) => {
    const [visible, setVisible] = useState(false)

    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={`pr-12 ${field}`} />
            <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-muted hover:text-link"
            >
                <span aria-hidden className="material-symbols-outlined">{visible ? "visibility_off" : "visibility"}</span>
            </button>
        </div>
    )
}

export default PasswordInput
