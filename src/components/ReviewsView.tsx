import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Star } from 'lucide-react';
import {
  INITIAL_REVIEWS,
  type GuestReview,
  type MenuItem,
  type RestaurantProfileData,
} from '../data/bistroData';
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface ReviewsViewProps {
  menuItems: MenuItem[];
  restaurantInfo: RestaurantProfileData;
  user: User | null;
  onSignIn: () => Promise<User | null>;
}

export function ReviewsView({
  menuItems,
  restaurantInfo,
  user,
  onSignIn,
}: ReviewsViewProps) {
  const [liveReviews, setLiveReviews] = useState<GuestReview[]>([]);
  const [ratingFilter, setRatingFilter] = useState<'all' | 5 | 4>('all');
  const [author, setAuthor] = useState(user?.displayName ?? '');
  const [orderedDish, setOrderedDish] = useState(
    menuItems[0]?.name ?? 'Truffle Arancini'
  );
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user?.displayName && !author) {
      setAuthor(user.displayName.slice(0, BLUEPRINT_LIMITS.AUTHOR_MAX));
    }
  }, [user?.displayName, author]);

  useEffect(() => {
    const reviewsPath = 'reviews';
    const q = query(
      collection(db, reviewsPath),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: GuestReview[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            author: String(data.author ?? 'Guest'),
            roleOrContext: String(data.roleOrContext ?? 'Verified Diner'),
            rating: Number(data.rating ?? 5),
            date: String(data.date ?? 'Recent Visit'),
            orderedDish: String(data.orderedDish ?? ''),
            comment: String(data.comment ?? ''),
          };
        });
        setLiveReviews(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, reviewsPath);
      }
    );

    return unsubscribe;
  }, []);

  const allReviews = useMemo(
    () => [...liveReviews, ...INITIAL_REVIEWS],
    [liveReviews]
  );

  const visibleReviews = useMemo(() => {
    if (ratingFilter === 'all') return allReviews;
    return allReviews.filter((rev) => rev.rating === ratingFilter);
  }, [allReviews, ratingFilter]);

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    const cleanAuthor = author.trim().slice(0, BLUEPRINT_LIMITS.AUTHOR_MAX);
    const cleanComment = comment.trim().slice(0, BLUEPRINT_LIMITS.COMMENT_MAX);
    if (!cleanAuthor || cleanComment.length < BLUEPRINT_LIMITS.COMMENT_MIN || submitting) {
      return;
    }

    setNotice('');
    setSubmitting(true);

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await onSignIn();
      } catch {
        setNotice('Sign in with Google to publish your review.');
        setSubmitting(false);
        return;
      }
    }

    if (!activeUser) {
      setNotice('Sign in with Google to publish your review.');
      setSubmitting(false);
      return;
    }

    const reviewId = `rev-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reviewPath = `reviews/${reviewId}`;
    const formattedDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        authorUid: activeUser.uid,
        author: cleanAuthor,
        roleOrContext: 'Verified Diner',
        rating,
        date: formattedDate,
        orderedDish: orderedDish.slice(0, BLUEPRINT_LIMITS.DISH_NAME_MAX),
        comment: cleanComment,
        createdAt: serverTimestamp(),
      });

      setComment('');
      setRating(5);
      setNotice('Thank you — your review is now saved.');
      window.setTimeout(() => setNotice(''), 3200);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, reviewPath);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Guest Reviews"
      className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-6 sm:pt-8 pb-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Reviews Feed */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E4E0D8]">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#181715]">
                Guest Reviews
              </h2>
              <p className="text-sm text-[#5C5852] mt-1 tabular-nums">
                {restaurantInfo.rating} average rating across{' '}
                {restaurantInfo.reviewCountLabel.toLowerCase()}
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter reviews by rating"
              className="inline-flex items-center p-1 bg-[#F3F1EC] border border-[#E4E0D8] rounded-lg self-start"
            >
              {(
                [
                  { id: 'all', label: 'All Ratings' },
                  { id: 5, label: '5 Stars' },
                  { id: 4, label: '4 Stars' },
                ] as const
              ).map((option) => (
                <button
                  key={String(option.id)}
                  type="button"
                  onClick={() => setRatingFilter(option.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    ratingFilter === option.id
                      ? 'bg-white text-[#181715] shadow-xs'
                      : 'text-[#5C5852] hover:text-[#181715]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#181715]">
                      {review.author}
                    </h3>
                    <p className="text-xs text-[#5C5852]">
                      {review.roleOrContext} · {review.date}
                    </p>
                  </div>
                  <div
                    className="inline-flex items-center gap-0.5 shrink-0"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < review.rating
                            ? 'fill-[#B87B1E] text-[#B87B1E]'
                            : 'text-[#D4CEC3]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-[#181715] leading-relaxed">
                  “{review.comment}”
                </p>

                <p className="text-xs text-[#5C5852]">
                  Dish enjoyed:{' '}
                  <span className="font-medium text-[#7A1F2B]">
                    {review.orderedDish}
                  </span>
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Right: Write a Review Form */}
        <aside className="lg:col-span-5 bg-white border border-[#E4E0D8] rounded-xl p-6">
          <h3 className="font-serif text-xl font-semibold text-[#181715]">
            Share Your Experience
          </h3>
          <p className="mt-1 text-xs text-[#5C5852]">
            Dined with us recently? Leave a note for our kitchen and fellow guests.
          </p>

          <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="rev-author"
                className="block text-xs font-semibold text-[#181715] mb-1"
              >
                Your Name
              </label>
              <input
                id="rev-author"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.AUTHOR_MAX}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Elena Rostova"
                className="w-full h-10 px-3 rounded-lg border border-[#E4E0D8] text-sm text-[#181715] focus:outline-none focus:border-[#7A1F2B]"
              />
            </div>

            <div>
              <label
                htmlFor="rev-dish"
                className="block text-xs font-semibold text-[#181715] mb-1"
              >
                Dish Enjoyed
              </label>
              <select
                id="rev-dish"
                value={orderedDish}
                onChange={(e) => setOrderedDish(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E4E0D8] bg-white text-sm text-[#181715] focus:outline-none focus:border-[#7A1F2B]"
              >
                {menuItems.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#181715] mb-1.5">
                Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= rating
                          ? 'fill-[#B87B1E] text-[#B87B1E]'
                          : 'text-[#D4CEC3]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="rev-comment"
                className="block text-xs font-semibold text-[#181715] mb-1"
              >
                Review
              </label>
              <textarea
                id="rev-comment"
                rows={4}
                required
                minLength={BLUEPRINT_LIMITS.COMMENT_MIN}
                maxLength={BLUEPRINT_LIMITS.COMMENT_MAX}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about the flavors, plating, and service..."
                className="w-full p-3 rounded-lg border border-[#E4E0D8] text-sm text-[#181715] focus:outline-none focus:border-[#7A1F2B]"
              />
            </div>

            {notice && (
              <p className="text-xs font-semibold text-[#1E6B4B]">{notice}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#7A1F2B] hover:bg-[#611721] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting
                ? 'Publishing...'
                : user
                  ? 'Post Review'
                  : 'Sign in with Google & Post Review'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
