import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import api from "../services/api";

export default function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/wallet/me")
      .then(({ data }) => setWallet(data?.data || null))
      .catch(() => setWallet(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Wallet &amp; Transactions</h1>
        <p className="text-sm text-ink-secondary">
          All wallet credits, charging payments, and refunds are recorded in an immutable ledger.
        </p>
      </div>

      <div className="card flex items-center justify-between p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Available Balance
          </p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {loading ? "—" : `₹${wallet?.balance ?? 0}`}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Wallet className="h-6 w-6" />
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-ink">Transaction History</h2>
        {wallet?.transactions?.length ? (
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {wallet.transactions.map((tx) => (
              <li key={tx._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-ink">{tx.description}</p>
                  <p className="text-xs text-ink-muted">{new Date(tx.createdAt).toLocaleString()}</p>
                </div>
                <span className={`font-semibold ${tx.type === "credit" ? "text-brand-700" : "text-ink"}`}>
                  {tx.type === "credit" ? "+" : "-"}₹{tx.amount}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-secondary">No transactions recorded yet.</p>
        )}
      </div>
    </div>
  );
}