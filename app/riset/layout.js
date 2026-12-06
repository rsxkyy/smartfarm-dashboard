import "./riset.css";

export const metadata = {
  title: "Smart Garden Kangkung",
  description:
    "Dashboard penelitian perbandingan pertumbuhan kangkung: Smart Garden Indoor (Kelompok A) vs Konvensional (Kelompok B).",
};

export default function RisetLayout({ children }) {
  return <div className="riset-shell">{children}</div>;
}

