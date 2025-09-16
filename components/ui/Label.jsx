export function Label({ className = "", ...props }) {
  return <label className={className} style={{ display:"block", marginBottom:4, fontSize:12, color:"#6b7280" }} {...props} />;
}
