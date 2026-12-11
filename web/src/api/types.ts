export type Role = "Admin" | "Client" | "Freelancer";

export interface UserDto { userId: string; email: string; fullName: string; roles: string[] }
export interface AuthResponse { token: string; expiration: string; refreshToken: string; refreshTokenExpiration: string; user: UserDto }
export interface AuthResult { succeeded: boolean; data?: AuthResponse | null; errors?: string[] }

export interface Paged<T> { items: T[]; totalCount: number; pageNumber: number; pageSize: number; totalPages: number }

export const ProjectStatus = { Pending: 0, UnderReview: 1, PriceSet: 2, InProgress: 3, Completed: 4, Cancelled: 5 } as const;
export const TaskStatus = { Draft: 0, Published: 1, Assigned: 2, Submitted: 3, RevisionRequested: 4, Completed: 5, Cancelled: 6 } as const;
export const ReviewDecision = { Approved: 0, RevisionRequested: 1, Rejected: 2 } as const;
export const SubmissionStatus = { Submitted: 0, Approved: 1, RevisionRequested: 2, Rejected: 3 } as const;
export const SupportStatus = { Open: 0, InProgress: 1, Closed: 2 } as const;
export const SupportPriority = { Low: 0, Medium: 1, High: 2, Urgent: 3 } as const;
export const MeetingStatus = { Pending: 0, Accepted: 1, Rejected: 2 } as const;
export const SubscriptionStatus = { Active: 0, Expired: 1, Cancelled: 2 } as const;
export const OfferStatus = { Pending: 0, Accepted: 1, Declined: 2, Expired: 3, Closed: 4 } as const;
export const ApprovalStatus = { Pending: 0, Approved: 1, Rejected: 2 } as const;

export interface Project { id: number; clientProfileId: number; title: string; description: string; hasCustomization: boolean; status: number; finalPrice: number | null; paidAmount?: number; currency: string; createdAt: string; updatedAt: string | null }
export interface ProjectService { id: number; projectId: number; serviceId: number; serviceName: string; customizationDetails: string | null }
export interface ProjectStatusHistory { id: number; oldStatus: number | null; newStatus: number; notes: string | null; changedAt: string }
export interface ProjectDetails extends Project { services: ProjectService[]; statusHistory: ProjectStatusHistory[] }
export interface Service { id: number; name: string; description: string; isActive: boolean }

export interface Solution { id: number; slug: string; name: string; tagline: string; description: string; features: string[]; nameAr: string; taglineAr: string; descriptionAr: string; featuresAr: string[]; demoUrl: string | null; price: number; customizationPrice: number | null; monthlyFee: number; category: string; serviceId: number | null; sortOrder: number; isActive: boolean }

export interface Meeting { id: number; projectId: number; clientProfileId: number; proposedAt: string; status: number; adminNotes: string | null; meetingUrl?: string | null; reviewedAt: string | null; createdAt: string }

export interface MarketingItem { id: number; marketingPackageId: number; name: string; description: string | null; defaultQuantity: number; isActive: boolean }
export interface MarketingPackage { id: number; name: string; description: string | null; durationMonths: number; defaultPrice: number; pricePerPlatform: number; isActive: boolean; items: MarketingItem[] }
export interface Subscription { id: number; projectId: number; marketingPackageId: number; packageName: string; priceAtPurchase: number; platforms: string[]; startDate: string; endDate: string; status: number; items: { id: number; nameSnapshot: string; quantity: number }[] }

export interface TaskItem { id: number; projectId?: number; trackId: number; title: string; description: string; rewardAmount: number; status: number; publishedDeadline: string; extensionDeadline: string | null; isAssignedToMe?: boolean; assignedFreelancerId?: number | null }
export interface TaskFile { fileId: number; originalFileName: string; contentType: string; sizeInBytes: number }
export interface TaskDetails extends TaskItem { requiredSkills: { skillId: number; skillName: string }[]; files?: TaskFile[]; statusHistory?: { id: number; oldStatus: number | null; newStatus: number; notes: string | null; changedAt: string }[] }
export interface Offer { id: number; taskId: number; freelancerProfileId: number; status: number; sentAt: string; respondedAt: string | null; taskTitle?: string; taskDescription?: string; taskRewardAmount?: number; taskPublishedDeadline?: string }
export interface TaskLimit { monthlyLimit: number; acceptedThisMonth: number; remaining: number }

export interface Submission { id: number; taskId: number; submittedAt: string; status: number }
export interface Review { id: number; taskSubmissionId: number; decision: number; feedback: string | null; reviewedAt: string }
export interface Revision { id: number; taskId: number; revisionNotes: string; newDeadline: string; status: number; createdAt: string }
export interface FileDto { id: number; originalFileName: string; contentType: string; sizeInBytes: number }

export interface FinanceSummary { freelancerProfileId: number; totalEarnings: number; totalDeductions: number; netBalance: number }
export interface LedgerEntry { id: number; taskId: number | null; entryType: number; amount: number; reason: string; createdAt: string }

export interface Track { id: number; name: string; description: string | null; isActive: boolean }
export interface Skill { id: number; name: string; description: string | null; isActive: boolean }
export interface FreelancerDetails { id: number; firstName: string; lastName: string; email: string; title: string; about: string; trackId: number; trackName: string; skills: { skillId: number; skillName: string; proficiencyLevel: number }[] }
export interface FreelancerStatus { approvalStatus: number; isAvailable: boolean }
export interface PendingFreelancer { id: number; fullName: string; email: string; title: string; trackName: string; createdAt: string }
export interface ClientProfile { id: number; businessName: string | null; businessType: string | null; websiteUrl: string | null }

export interface Ticket { id: number; createdByUserId: string; subject: string; status: number; priority: number; createdAt: string; closedAt: string | null }
export interface TicketMessage { id: number; senderUserId: string; messageText: string; sentAt: string; files: { fileId: number }[] }
export interface TicketDetails extends Ticket { messages: TicketMessage[] }

export interface NotificationItem { id: number; title: string; message: string; type: number; isRead: boolean; createdAt: string }

export interface UserAccount { id: string; fullName: string; email: string; isActive: boolean; roles: string[]; createdAt: string }
export interface AccountMe { id: string; firstName: string; lastName: string; fullName: string; email: string; phoneNumber: string | null }

export interface PortfolioFile { fileId: number; originalFileName: string; fileUrl: string; displayOrder: number }
export interface PortfolioItem { id: number; title: string; description: string; projectUrl: string | null; isPublished: boolean; createdAt: string; updatedAt: string | null; files: PortfolioFile[] }
export interface BlockItem { id: number; freelancerProfileId: number; taskId: number | null; reason: string; startedAt: string; endsAt: string }

export interface AuditEntry { id: number; userId: string | null; userEmail: string | null; role: string | null; method: string; action: string; path: string; statusCode: number; ipAddress: string | null; createdAt: string }
