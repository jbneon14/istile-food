// frontend-kitchen/src/components/StatusBadge.jsx
export default function StatusBadge({ status }) {
    const styles = {
      'Nouvelle':        { background: 'rgba(244,180,0,.2)',  color: '#F4B400' },
      'En préparation':  { background: 'rgba(56,189,248,.2)', color: '#38BDF8' },
      'Prête':           { background: 'rgba(16,185,129,.2)', color: '#10B981' },
      'Terminée':        { background: 'rgba(148,163,184,.2)',color: '#94A3B8' },
      'Annulée':         { background: 'rgba(214,28,46,.2)',  color: '#FCA5A5' },
    }
    const style = styles[status] || styles['Nouvelle']
  
    return (
      <span style={{
        display: 'inline-block',
        padding: '6px 14px',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: 800,
        letterSpacing: '.5px',
        textTransform: 'uppercase',
        ...style
      }}>
        {status}
      </span>
    )
  }