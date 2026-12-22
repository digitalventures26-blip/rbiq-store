import PhoneAuth from './PhoneAuth';
import useAuth from '../../hooks/useAuth';

// Shows the children only when the customer has a verified phone number.
// Otherwise it asks them to verify one first. (The backend enforces the same rule.)
export default function RequireVerifiedPhone({ children }) {
  const { user } = useAuth();
  if (user?.phoneNumber) return children;

  return (
    <div className="card mx-auto max-w-md p-6">
      <h2 className="text-lg font-bold">Verify your mobile number to continue</h2>
      <p className="mb-4 mt-1 text-sm text-slate-500">
        We need a verified number so our delivery team can reach you about your order.
      </p>
      <PhoneAuth mode="link" />
    </div>
  );
}