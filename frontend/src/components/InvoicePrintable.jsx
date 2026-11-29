export default function InvoicePrintable({ bill, settings }) {
  if (!bill) return null;
  const shop = settings || {};
  const fontSize = shop.fontSize || 12;

  return (
    <div
      id="printable-invoice"
      style={{ fontSize: `${fontSize}px`, maxWidth: shop.billWidth || '80mm' }}
      className="mx-auto bg-white p-4 text-neutral-900 font-mono border border-neutral-200 rounded-lg print:border-none print:shadow-none"
    >
      <div className="text-center border-b border-dashed border-neutral-400 pb-3 mb-3">
        <h2 className="font-bold text-base uppercase tracking-wider">
          {shop.shopName || 'SARVI COLLECTION'}
        </h2>
        {shop.shopAddress && <p className="text-[0.85em] mt-0.5">{shop.shopAddress}</p>}
        {shop.mobileNumber && <p className="text-[0.85em]">Ph: {shop.mobileNumber}</p>}
      </div>

      <div className="text-[0.85em] space-y-0.5 mb-3 border-b border-dashed border-neutral-400 pb-2">
        <div className="flex justify-between">
          <span>Invoice:</span>
          <span className="font-bold">{bill.billNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{bill.createdAt ? new Date(bill.createdAt).toLocaleString() : new Date().toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>Customer:</span>
          <span>{bill.customerName || 'Walk-in Customer'}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment:</span>
          <span>{bill.paymentMethod}</span>
        </div>
      </div>

      <table className="w-full text-[0.85em] mb-3 border-b border-dashed border-neutral-400">
        <thead>
          <tr className="border-b border-neutral-300 text-left">
            <th className="py-1">Item</th>
            <th className="py-1 text-center">Qty</th>
            <th className="py-1 text-right">Amt</th>
          </tr>
        </thead>
        <tbody>
          {(bill.items || []).map((item, i) => (
            <tr key={item.id || i}>
              <td className="py-1 pr-2">
                {item.productName}
                {(item.size || item.colour) && (
                  <span className="block text-[0.85em] text-neutral-500">
                    {[item.size, item.colour].filter(Boolean).join(' / ')}
                  </span>
                )}
              </td>
              <td className="py-1 text-center">{item.quantity}</td>
              <td className="py-1 text-right">₹{(item.lineTotal ?? 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-[0.85em] space-y-1">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>₹{(bill.subtotal ?? 0).toFixed(2)}</span>
        </div>
        {(bill.discountAmount ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>Discount</span>
            <span>-₹{bill.discountAmount.toFixed(2)}</span>
          </div>
        )}
        {(bill.gstPercent ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>GST ({bill.gstPercent}%)</span>
            <span>₹{(bill.gstAmount ?? 0).toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-[1.1em] border-t border-dashed border-neutral-400 pt-1.5 mt-1.5">
          <span>GRAND TOTAL</span>
          <span>₹{(bill.grandTotal ?? 0).toFixed(2)}</span>
        </div>
      </div>

      {shop.invoiceFooter && (
        <p className="mt-4 pt-2 border-t border-dashed border-neutral-400 text-center text-[0.8em] text-neutral-600">
          {shop.invoiceFooter}
        </p>
      )}
    </div>
  );
}

