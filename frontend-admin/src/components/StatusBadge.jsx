export default function StatusBadge({ status }) {
    const cls = ['Prête', 'Terminée'].includes(status) ? 'ready'
      : status === 'En préparation' ? 'prep'
      : status === 'Annulée' ? 'cancelled' : 'new'
    return <span className={`pill ${cls}`}>{status}</span>
  }