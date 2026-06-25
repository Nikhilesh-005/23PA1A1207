import { Router } from 'express';

const router = Router();


const mockDepots = {
  depots: [
    { ID: 1, MechanicHours: 60 },
    { ID: 2, MechanicHours: 25 },
    { ID: 3, MechanicHours: 10 },
    { ID: 4, MechanicHours: 0 } 
  ]
};


const mockVehicles = {
  vehicles: [
    { TaskID: 'T101', Duration: 25, Impact: 30 },
    { TaskID: 'T102', Duration: 15, Impact: 20 },
    { TaskID: 'T103', Duration: 30, Impact: 40 },
    { TaskID: 'T104', Duration: 10, Impact: 15 },
    { TaskID: 'T105', Duration: 20, Impact: 25 }
  ]
};


const mockNotifications = {
  notifications: [
    {
      notificationId: 'N1',
      studentId: 12345,
      type: 'Event',
      title: 'Tech Fest 2026',
      message: 'Register for the national hackathon.',
      createdAt: '2026-06-25T10:00:00.000Z'
    },
    {
      notificationId: 'N2',
      studentId: 12345,
      type: 'Placement',
      title: 'Google Drive Announcement',
      message: 'Shortlisted candidates updated for SWE role.',
      createdAt: '2026-06-25T12:00:00.000Z'
    },
    {
      notificationId: 'N3',
      studentId: 12345,
      type: 'Result',
      title: 'Odd Semester Results Out',
      message: 'Verify your marks on the portal.',
      createdAt: '2026-06-25T11:00:00.000Z'
    },
    {
      notificationId: 'N4',
      studentId: 12345,
      type: 'Placement',
      title: 'Microsoft Referral Opportunity',
      message: 'Submit resumes by tomorrow.',
      createdAt: '2026-06-25T13:00:00.000Z' // Newer Placement
    },
    {
      notificationId: 'N5',
      studentId: 12345,
      type: 'General', // Fallback priority
      title: 'Holiday Notice',
      message: 'Depot is closed on Saturday.',
      createdAt: '2026-06-25T09:00:00.000Z'
    }
  ]
};

router.get('/depots', (req, res) => {
  res.json(mockDepots);
});

router.get('/vehicles', (req, res) => {
  res.json(mockVehicles);
});

router.get('/notifications', (req, res) => {
  // If studentId parameter is present, we could filter but returning all for general test is safe
  res.json(mockNotifications);
});

export default router;
