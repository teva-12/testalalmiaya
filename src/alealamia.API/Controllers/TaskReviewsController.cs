using alealamia.API.Helpers.Extensions;
using alealamia.Application.DTOs.Delivery;
using alealamia.Application.DTOs.TaskReview;
using alealamia.Application.DTOs.TaskSubmission;
using alealamia.Application.Interfaces.Services;
using alealamia.Domain.Constants;
using alealamia.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace alealamia.API.Controllers
{
    [Route("api/admin/task-reviews")]
    [ApiController]
    [Authorize(Roles = AppRoles.Admin)]
    public class TaskReviewsController : ControllerBase
    {
        private readonly ITaskReviewService _taskReview;
        private readonly ITaskDeliveryService _delivery;
        private readonly IUserNotifier _userNotifier;

        public TaskReviewsController(ITaskReviewService taskReview, ITaskDeliveryService delivery, IUserNotifier userNotifier)
        {
            _taskReview = taskReview;
            _delivery = delivery;
            _userNotifier = userNotifier;
        }

        [HttpPost("{submissionId:int}/review")]
        public async Task<ActionResult<TaskReviewDto>> Add(int submissionId,ReviewTaskSubmissionDto dto)
        {
            // Goes through the delivery service: approving pays the freelancer, a revision request or a
            // rejection moves the task on, and a second review of the same delivery is refused.
            var result = await _delivery.ReviewAsync(User.GetUserId(), submissionId, new ReviewSubmissionRequest
            {
                Decision = dto.Decision,
                Feedback = dto.Feedback,
                NewDeadline = dto.NewDeadline
            });

            var (title, text) = result.Decision switch
            {
                ReviewDecision.Approved => ("Your delivery was approved", "Great work! The reward was added to your earnings."),
                ReviewDecision.RevisionRequested => ("Changes requested on your delivery", string.IsNullOrWhiteSpace(result.Feedback)
                    ? "Please open the task, read the feedback and send a new version."
                    : $"Feedback: {Shorten(result.Feedback)}"),
                _ => ("Your delivery was not accepted", string.IsNullOrWhiteSpace(result.Feedback)
                    ? "Open the task to see the details."
                    : $"Feedback: {Shorten(result.Feedback)}")
            };
            await _userNotifier.NotifySubmissionOwnerAsync(submissionId, title, text, NotificationType.TaskUpdate);

            return CreatedAtAction(nameof(GetById),new {id = result.Id },result);
        }

        private static string Shorten(string value) => value.Length <= 200 ? value : value[..200] + "...";

        [HttpGet("{id:int}")]
        public async Task<ActionResult<TaskReviewDto>> GetById(int id)
        {
            var result = await _taskReview.GetByIdAsync(id);

            if (result == null)
                return NotFound();

            return Ok(result);
        }

        [HttpGet("submission/{submissionId:int}")]
        public async Task<ActionResult<IEnumerable<TaskReviewDto>>> GetBySubmissionId(int submissionId)
        {
            var result = await _taskReview.GetBySubmissionIdAsync(submissionId);

            return Ok(result);
        }

        [HttpGet("pending")]
        public async Task<ActionResult<IEnumerable<TaskSubmissionDto>>> GetByPending()
        {
            var result = await _taskReview.GetPendingSubmissionsAsync();
            return Ok(result);
        }
    }
}
