import { Client, Project, Invoice, Asset, Activity } from "@/types";

export const mockClients: Client[] = [
  {
    id: "1",
    name: "John Smith",
    email: "john@kwikbet.com",
    company: "KwikBet Gaming Co.",
    phone: "+254 712 345 678",
    address: "Nairobi, Kenya",
    projectsCount: 3,
    totalRevenue: 12500,
    status: "active",
    tags: ["High Priority", "Gaming", "Mobile"],
    createdAt: "2024-01-15",
    lastContact: "2 days ago",
    notes: "Great client, always pays on time. Working on mobile app redesign."
  },
  {
    id: "2",
    name: "Sarah Tech",
    email: "sarah@techstart.com",
    company: "TechStart",
    phone: "+254 701 234 567",
    address: "Kampala, Uganda",
    projectsCount: 1,
    totalRevenue: 3200,
    status: "new",
    tags: ["Startup", "Branding"],
    createdAt: "2024-11-01",
    lastContact: "5 hours ago",
    notes: "New startup, very excited about their brand identity project."
  },
  {
    id: "3",
    name: "Mike Brown",
    email: "mike@localcafe.com",
    company: "Local Cafe",
    phone: "+254 722 345 678",
    address: "Mombasa, Kenya",
    projectsCount: 2,
    totalRevenue: 1800,
    status: "overdue",
    tags: ["Restaurant", "Print"],
    createdAt: "2024-09-20",
    lastContact: "1 week ago",
    notes: "Payment overdue on invoice #043. Need to follow up."
  },
  {
    id: "4",
    name: "Lisa Johnson",
    email: "lisa@creativeco.com",
    company: "Creative Co.",
    phone: "+254 733 456 789",
    projectsCount: 4,
    totalRevenue: 8900,
    status: "active",
    tags: ["Agency", "Web Design"],
    createdAt: "2024-06-10",
    lastContact: "1 day ago"
  },
  {
    id: "5",
    name: "David Wilson",
    email: "david@startup.io",
    company: "Startup IO",
    projectsCount: 1,
    totalRevenue: 2500,
    status: "inactive",
    tags: ["Tech", "Logo"],
    createdAt: "2024-03-05",
    lastContact: "2 months ago"
  }
];

export const mockProjects: Project[] = [
  {
    id: "1",
    name: "Mobile App Redesign",
    description: "Complete redesign of the KwikBet mobile gaming application",
    clientId: "1",
    client: "KwikBet Gaming",
    status: "draft",
    budget: 5000,
    spent: 3200,
    deadline: "2024-12-25",
    startDate: "2024-11-01",
    progress: 80,
    priority: "high",
    tags: ["Mobile", "Gaming", "UI/UX"],
    teamMembers: ["Sarah", "Mike"],
    files: [],
    createdAt: "2024-11-01",
    updatedAt: "2024-12-10"
  },
  {
    id: "2",
    name: "Brand Guidelines",
    description: "Comprehensive brand identity and guidelines for TechStart",
    clientId: "2",
    client: "TechStart",
    status: "revision",
    budget: 3000,
    spent: 1800,
    deadline: "2025-01-15",
    startDate: "2024-11-15",
    progress: 60,
    priority: "medium",
    tags: ["Branding", "Guidelines"],
    teamMembers: ["Sarah"],
    files: [],
    createdAt: "2024-11-15",
    updatedAt: "2024-12-08"
  },
  {
    id: "3",
    name: "Logo Rebrand",
    description: "Fresh logo design for TechStart's new direction",
    clientId: "2",
    client: "TechStart",
    status: "brief",
    budget: 2000,
    spent: 500,
    deadline: "2024-12-20",
    startDate: "2024-12-01",
    progress: 25,
    priority: "medium",
    tags: ["Logo", "Rebrand"],
    teamMembers: ["Sarah"],
    files: [],
    createdAt: "2024-12-01",
    updatedAt: "2024-12-05"
  },
  {
    id: "4",
    name: "Website Redesign",
    description: "Modern website redesign for Local Cafe",
    clientId: "3",
    client: "Local Cafe",
    status: "approval",
    budget: 3500,
    spent: 3000,
    deadline: "2025-01-10",
    startDate: "2024-10-15",
    progress: 90,
    priority: "low",
    tags: ["Website", "Restaurant"],
    teamMembers: ["Mike"],
    files: [],
    createdAt: "2024-10-15",
    updatedAt: "2024-12-09"
  },
  {
    id: "5",
    name: "Social Media Campaign",
    description: "Visual assets for social media marketing campaign",
    clientId: "3",
    client: "Local Cafe",
    status: "brief",
    budget: 800,
    spent: 200,
    deadline: "2024-12-18",
    startDate: "2024-12-05",
    progress: 20,
    priority: "low",
    tags: ["Social Media", "Marketing"],
    teamMembers: ["Sarah"],
    files: [],
    createdAt: "2024-12-05",
    updatedAt: "2024-12-06"
  }
];

export const mockInvoices: Invoice[] = [
  {
    id: "1",
    invoiceNumber: "INV-2024-045",
    clientId: "1",
    client: "KwikBet Gaming",
    projectId: "1",
    project: "Mobile App Redesign",
    amount: 5220,
    tax: 720,
    status: "sent",
    createdAt: "2024-12-12",
    dueDate: "2025-01-11",
    items: [
      {
        id: "1",
        description: "UI Design Phase",
        quantity: 40,
        rate: 75,
        amount: 3000
      },
      {
        id: "2",
        description: "Logo Design",
        quantity: 1,
        rate: 1500,
        amount: 1500
      }
    ],
    notes: "Thank you for your business! Payment due within 30 days."
  },
  {
    id: "2",
    invoiceNumber: "INV-2024-044",
    clientId: "2",
    client: "TechStart",
    projectId: "3",
    project: "Logo Design",
    amount: 2500,
    tax: 0,
    status: "paid",
    createdAt: "2024-11-25",
    dueDate: "2024-12-01",
    paidDate: "2024-11-30",
    items: [
      {
        id: "3",
        description: "Logo Design & Concepts",
        quantity: 1,
        rate: 2500,
        amount: 2500
      }
    ]
  },
  {
    id: "3",
    invoiceNumber: "INV-2024-043",
    clientId: "3",
    client: "Local Cafe",
    projectId: "2",
    project: "Brand Guidelines",
    amount: 1800,
    tax: 0,
    status: "overdue",
    createdAt: "2024-10-28",
    dueDate: "2024-11-28",
    items: [
      {
        id: "4",
        description: "Brand Guidelines Development",
        quantity: 1,
        rate: 1800,
        amount: 1800
      }
    ]
  }
];

export const mockAssets: Asset[] = [
  {
    id: "1",
    filename: "logo-v1.png",
    fileType: "image/png",
    fileSize: 245000,
    url: "/placeholder.svg",
    projectId: "3",
    clientId: "2",
    tags: ["Logo", "Draft"],
    uploadedBy: "Sarah",
    uploadedAt: "2024-12-10",
    folder: "TechStart/Logo Design"
  },
  {
    id: "2",
    filename: "ui-kit.fig",
    fileType: "application/figma",
    fileSize: 5800000,
    url: "/placeholder.svg",
    projectId: "1",
    clientId: "1",
    tags: ["UI Kit", "Mobile"],
    uploadedBy: "Sarah",
    uploadedAt: "2024-12-08",
    folder: "KwikBet/Mobile App"
  },
  {
    id: "3",
    filename: "hero-img.jpg",
    fileType: "image/jpeg",
    fileSize: 1200000,
    url: "/placeholder.svg",
    projectId: "4",
    clientId: "3",
    tags: ["Website", "Hero"],
    uploadedBy: "Mike",
    uploadedAt: "2024-12-05",
    folder: "Local Cafe/Website"
  }
];

export const mockActivities: Activity[] = [
  {
    id: "1",
    type: "approval",
    message: "Logo approved by KwikBet",
    timestamp: "2024-12-10T14:30:00Z",
    userId: "1",
    relatedId: "1",
    relatedType: "project"
  },
  {
    id: "2",
    type: "payment",
    message: "Payment received: $2,500",
    timestamp: "2024-12-10T10:15:00Z",
    userId: "2",
    relatedId: "2",
    relatedType: "invoice"
  },
  {
    id: "3",
    type: "upload",
    message: "Brand guidelines uploaded",
    timestamp: "2024-12-09T16:45:00Z",
    userId: "1",
    relatedId: "2",
    relatedType: "project"
  },
  {
    id: "4",
    type: "message",
    message: "New client message received",
    timestamp: "2024-12-09T09:20:00Z",
    userId: "3",
    relatedId: "3",
    relatedType: "client"
  }
];