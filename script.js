document.addEventListener('DOMContentLoaded', () => {
    const reviewForm = document.getElementById('reviewForm');
    const stars = document.querySelectorAll('#starRating .star');
    const reviewsContainer = document.getElementById('reviewsContainer');
    const emptyState = document.getElementById('emptyState');
    const reviewCountBadge = document.getElementById('reviewCount');

    let currentRating = 0;
    let reviews = JSON.parse(localStorage.getItem('bookReviews')) || [];

    // --- Core Initialization ---
    init();

    function init() {
        setupStars();
        renderReviews();
        reviewForm.addEventListener('submit', handleFormSubmit);
    }

    // --- Star Rating Interactive Logic ---
    function setupStars() {
        stars.forEach(star => {
            // Hover states
            star.addEventListener('mouseover', () => highlightStars(star.dataset.value));
            star.addEventListener('mouseleave', () => highlightStars(currentRating));
            
            // Click/Set state
            star.addEventListener('click', () => {
                currentRating = parseInt(star.dataset.value);
                highlightStars(currentRating);
            });
        });
    }

    function highlightStars(rating) {
        stars.forEach(star => {
            if (parseInt(star.dataset.value) <= rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    function resetStars() {
        currentRating = 0;
        highlightStars(0);
    }

    // --- Form submission handling ---
    function handleFormSubmit(e) {
        e.preventDefault();

        if (currentRating === 0) {
            alert('Please select a star rating for the book.');
            return;
        }

        const newReview = {
            id: Date.now(),
            title: document.getElementById('bookTitle').value.trim(),
            author: document.getElementById('bookAuthor').value.trim(),
            rating: currentRating,
            feedback: document.getElementById('bookFeedback').value.trim()
        };

        reviews.unshift(newReview); // Push new review to the top of the feed
        updateLocalStorage();
        renderReviews();
        
        // Reset inputs
        reviewForm.reset();
        resetStars();
    }

    // --- Render DOM elements ---
    function renderReviews() {
        reviewsContainer.innerHTML = '';
        
        // Update Metadata/Badges
        reviewCountBadge.innerText = `${reviews.length} review${reviews.length === 1 ? '' : 's'}`;

        if (reviews.length === 0) {
            emptyState.style.display = 'block';
            return;
        } else {
            emptyState.style.display = 'none';
        }

        reviews.forEach(review => {
            const card = document.createElement('div');
            card.className = 'review-card';
            
            // Build rating string dynamically
            const starString = '&#9733;'.repeat(review.rating) + '&#9734;'.repeat(5 - review.rating);

            card.innerHTML = `
                <button class="delete-btn" onclick="deleteReview(${review.id})">Delete</button>
                <h3>${escapeHTML(review.title)}</h3>
                <div class="review-author">by ${escapeHTML(review.author)}</div>
                <div class="review-stars">${starString}</div>
                <p class="review-text">${escapeHTML(review.feedback)}</p>
            `;
            reviewsContainer.appendChild(card);
        });
    }

    // --- Global Window Scope for Delete Event Trigger ---
    window.deleteReview = function(id) {
        reviews = reviews.filter(review => review.id !== id);
        updateLocalStorage();
        renderReviews();
    };

    function updateLocalStorage() {
        localStorage.setItem('bookReviews', JSON.stringify(reviews));
    }

    // --- Simple Security Helper to prevent Cross-Site Scripting (XSS) ---
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});