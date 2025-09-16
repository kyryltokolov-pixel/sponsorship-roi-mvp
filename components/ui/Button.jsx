export function Button({ children, className = "", ...props }) {
  return <button className={`btn block ${className}`} {...props}>{children}</button>;
}
