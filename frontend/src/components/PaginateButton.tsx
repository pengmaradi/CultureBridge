import { type ButtonHTMLAttributes } from 'react';


interface PaginateButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  buttonText: string
}


export const PaginateButton = ({
  buttonText,
  className = '',
  ...props
}: PaginateButtonProps) => {

  const defaultClass = 'p-2 rounded disabled:cursor-not-allowed disabled:hover:bg-sky-200/30 hover:bg-sky-500';

  return (
    <button
      type="button"
      className={`${defaultClass} ${className ?? ''}`}
      {...props}>
      {buttonText}
    </button>
  );
};
