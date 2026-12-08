import { useEffect, useState } from "react";
import axios from "axios";
import { getPetImageUrl } from "../utils/petImage.js";
import "./profile.css";

const API_URL = "http://localhost:5001/api/userdata";

function Profile() {
    const [profile, setProfile] = useState(null);
    const [adoptedPets, setAdoptedPets] = useState([]);
    const [applicationHistory, setApplicationHistory] = useState([]);
    const [form, setForm] = useState({
        gender: "",
        location: "",
        phone: "",
        address: ""
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadProfile = async () => {
            try {
                const response = await axios.get(API_URL, { withCredentials: true });
                const {
                    profile: userProfile,
                    adoptedPets: pets = [],
                    applicationHistory: applications = []
                } = response.data.data;

                if (!userProfile) {
                    throw new Error("Profile data was not returned.");
                }

                if (isMounted) {
                    setProfile(userProfile);
                    setAdoptedPets(pets);
                    setApplicationHistory(applications);
                    setForm({
                        gender: userProfile.gender || "",
                        location: userProfile.location || "",
                        phone: userProfile.phone == null ? "" : String(userProfile.phone),
                        address: userProfile.address || ""
                    });
                }
            } catch (requestError) {
                if (isMounted) {
                    setError(
                        requestError.response?.data?.message ||
                        (requestError.response?.status === 401
                            ? "Please log in to view your profile."
                            : requestError.message || "Unable to load your profile.")
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadProfile();
        return () => {
            isMounted = false;
        };
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((currentForm) => ({ ...currentForm, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await axios.patch(`${API_URL}/profile`, form, {
                withCredentials: true
            });
            setProfile((currentProfile) => ({
                ...currentProfile,
                ...response.data.data
            }));
            setMessage("Your profile has been updated.");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                requestError.message ||
                "Unable to update your profile."
            );
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <main className="profile-page"><p className="profile-notice">Loading your profile...</p></main>;
    }

    if (!profile) {
        return (
            <main className="profile-page">
                <p className="profile-alert" role="alert">{error}</p>
            </main>
        );
    }

    const account = profile.userId && typeof profile.userId === "object"
        ? profile.userId
        : {};

    return (
        <main className="profile-page">
            <header className="profile-header">
                <p className="profile-eyebrow">YOUR ACCOUNT</p>
                <h1>My Profile</h1>
                <p>Manage your contact details and see your adopted companions.</p>
            </header>

            <div className="profile-layout">
                <section className="profile-card">
                    <div className="profile-account">
                        <div className="profile-avatar" aria-hidden="true">
                            {(account.fname || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2>{account.fname || "Your account"}</h2>
                            {account.email && <p>{account.email}</p>}
                        </div>
                    </div>

                    {error && <p className="profile-alert" role="alert">{error}</p>}
                    {message && <p className="profile-success" role="status">{message}</p>}

                    <form className="profile-form" onSubmit={handleSubmit}>
                        <label>
                            Gender
                            <select name="gender" value={form.gender} onChange={handleChange} required>
                                <option value="" disabled>Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </label>

                        <label>
                            Location
                            <input
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Phone
                            <input
                                name="phone"
                                type="tel"
                                value={form.phone}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Address
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                rows="3"
                                required
                            />
                        </label>

                        <button className="profile-save-button" type="submit" disabled={isSaving}>
                            {isSaving ? "Saving..." : "Save changes"}
                        </button>
                    </form>
                </section>

                <section className="profile-card adopted-pets-section">
                    <div className="adopted-pets-heading">
                        <div>
                            <p className="profile-eyebrow">FOREVER FRIENDS</p>
                            <h2>My adopted pets</h2>
                        </div>
                        <span className="adopted-pets-count">{adoptedPets.length}</span>
                    </div>

                    {adoptedPets.length === 0 ? (
                        <p className="profile-empty">Your approved adoptions will show up here.</p>
                    ) : (
                        <div className="adopted-pets-list">
                            {adoptedPets.map((pet) => (
                                <article className="adopted-pet" key={pet._id}>
                                    {pet.imagePath && (
                                        <img src={getPetImageUrl(pet.imagePath)} alt={pet.name} />
                                    )}
                                    <div>
                                        <h3>{pet.name}</h3>
                                        <p>{[pet.age, pet.gender].filter(Boolean).join(" · ")}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="profile-card application-history-section">
                    <div className="adopted-pets-heading">
                        <div>
                            <p className="profile-eyebrow">YOUR REQUESTS</p>
                            <h2>Application history</h2>
                        </div>
                        <span className="adopted-pets-count">{applicationHistory.length}</span>
                    </div>

                    {applicationHistory.length === 0 ? (
                        <p className="profile-empty">You haven’t submitted any adoption applications yet.</p>
                    ) : (
                        <div className="application-history-list">
                            {applicationHistory.map((application) => (
                                <article className="application-history-item" key={application._id}>
                                    {application.petId?.imagePath && (
                                        <img
                                            src={getPetImageUrl(application.petId.imagePath)}
                                            alt={application.petId.name}
                                        />
                                    )}
                                    <div className="application-history-details">
                                        <h3>{application.petId?.name || "Pet no longer available"}</h3>
                                        <p>
                                            Submitted{" "}
                                            {new Date(application.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className={`application-status status-${application.status.toLowerCase()}`}>
                                        {application.status}
                                    </span>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Profile;
