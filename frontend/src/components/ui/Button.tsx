export interface ButtonProps {
    variant : "primary" | "secondary" ;
    size : "sm" | "md" | "lg";
    text : string;
    startIcon? : any; // optional means not needed compulsary
    onClick : () => void;
}

const styleVariant = {
    primary : ""
}

export const Button = (props : ButtonProps)=> {
    return <button>
        props.text
    </button>
}

<Button variant="primary" size="md" onClick={()=>{}} text={"ih"} />