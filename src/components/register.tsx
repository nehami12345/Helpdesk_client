import { useNavigate, Link } from 'react-router-dom';
import { register as registerService, login as loginService } from '../services/authService';
import { useEffect, useState, type FunctionComponent } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from './errorMessage';
import LoadingMessage from './LoadingMessage';
import '../css/register.css';

interface FormData {
  name: string;
  email: string;
  password: string;
}

interface RegisterProps { }

const Register: FunctionComponent<RegisterProps> = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>();
  const { state, dispatch } = useAuth();
  const [userExistsError, setUserExistsError] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  useEffect(() => {
    if (state.token) {
      navigate('/dashboard');
    }
  }, [state.token, navigate]);
  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setUserExistsError(false);
    setGeneralError('');
    try {
      const response = await registerService(data.name, data.email, data.password);

      let { token, user } = response;
      if (!token) {
        const loginResp = await loginService(data.email, data.password);
        token = loginResp.token;
        user = loginResp.user;
      }
      if (token && user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        dispatch({
          type: 'LOGIN',
          payload: { user, token }
        });

      } else {
        navigate('/login');
      }
    } catch (error: any) {
      if (error.response?.status === 409) {
        setUserExistsError(true);
      } else {
        setGeneralError(error.response?.data?.message || 'Something went wrong. Please try again later.');
      }
    }
  };
  return <div className="register-container">
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2>Create Account</h2>

      <label htmlFor="name">name</label>
      <input
        type="text"
        id="name"
        {...register("name", {
          required: "name is required",
          minLength: { value: 3, message: "name must be at least 3 characters" }
        })} />
      {errors.name && <span className="error-msg">{errors.name.message}</span>}

      <label htmlFor="email">email</label>
      <input
        type="email"
        id="email"
        {...register("email", {
          required: "email is required"
        })} />
      {errors.email && <span className="error-msg">{errors.email.message}</span>}

      <label htmlFor="password">password</label>
      <div className="password-group">
        <input
          type={showPassword ? 'text' : 'password'}
          id="password"
          {...register("password", {
            required: "password is required"
          })} />
        <button
          type="button"
          className="toggle-password"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>
      {errors.password && <span className="error-msg">{errors.password.message}</span>}

      <div>
        {isSubmitting && (
          <LoadingMessage
            message="Creating your account..."
            type="small"
          />
        )}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account...' : 'Sign Up'}
        </button>
      </div>

      <p>Already registered? <Link to="/login">Login here</Link></p>
      {userExistsError && (
        <ErrorMessage
          message="User already exists. Please login or use another email address."
          type="small"
        />
      )}
      {generalError && (
        <ErrorMessage
          message={generalError}
          type="small"
        />
      )}
    </form>
  </div>;
}

export default Register;





