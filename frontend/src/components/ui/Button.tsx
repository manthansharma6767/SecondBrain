export interface ButtonProps {
    variant : "primary" | "secondary" ;
    size : "sm" | "md" | "lg";
    text : string;
    startIcon? : any; // optional means not needed compulsary
    endIcon? : any;
    onClick : () => void;
}

export const Button = (props : ButtonProps)=> {
    return <button>
        Add content
    </button>
}

<Button variant="primary" size="md" onClick={()=>{}} text={"ih"} />