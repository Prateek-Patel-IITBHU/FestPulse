
export default function CampaignTable({ campaigns = [] }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white">
      <div className="border-b p-6">
        <h3 className="text-lg font-semibold">
          Campaign Performance
        </h3>

        <p className="text-sm text-slate-500">
          Historical campaign results from your dataset
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="p-4">Campaign</th>
              <th className="p-4">Registrations</th>
              <th className="p-4">Attendees</th>
              <th className="p-4">Conversion</th>
            </tr>
          </thead>

          <tbody>
            {campaigns.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-slate-500">
                  No campaign data available
                </td>
              </tr>
            ) : (
              campaigns.map((campaign) => (
                <tr key={campaign.campaignId} className="border-t">
                  <td className="p-4 font-medium text-slate-800">
                    {campaign.name}
                  </td>

                  <td className="p-4">
                    {Number(campaign.registrations || 0).toLocaleString("en-IN")}
                  </td>

                  <td className="p-4">
                    {Number(campaign.attendees || 0).toLocaleString("en-IN")}
                  </td>

                  <td className="p-4">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">
                      {Number(campaign.attendanceRate || 0).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
