// News articles shown at /news and on the home page (served by /api/news).
// Newest first is handled by the server (sorted by `date`).
//
// Each article looks like:
// {
//   slug: 'board-meeting-january',   // URL: /news/board-meeting-january
//   title: 'January Board Meeting',
//   date: '2027-01-12',              // ISO date (YYYY-MM-DD)
//   summary: 'One or two sentences shown in the news list.',
//   body: [                          // one string per paragraph
//     'First paragraph.',
//     'Second paragraph.',
//   ],
// },
export default [];
