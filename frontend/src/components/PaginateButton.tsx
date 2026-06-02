import { type ButtonHTMLAttributes, type ReactNode } from 'react';


interface PaginateButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  buttonText: string | ReactNode
}


export const PaginateButton = ({
  buttonText,
  className = '',
  ...props
}: PaginateButtonProps) => {

  const defaultClass = 'flex justify-center items-center size-10 rounded disabled:cursor-not-allowed shadow-xl cursor-pointer disabled:hover:bg-sky-200/30 hover:bg-sky-700';

  return (
    <button
      type="button"
      className={`${defaultClass} ${className ?? ''}`}
      {...props}>
      {buttonText}
    </button>
  );
};
