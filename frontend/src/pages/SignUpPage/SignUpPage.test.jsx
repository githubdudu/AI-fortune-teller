import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AppContext } from '$/context/AppContextProvider';
import apiClient from '$/utils/apiClient';
import SignUp from './SignUpPage';

vi.mock('$/utils/firebase.js', () => ({
  registerWithEmailAndPassword: vi.fn(),
}));

describe('SignUp page', () => {
  it('shows a rate-limit message when a backend request returns 429', async () => {
    const { registerWithEmailAndPassword } = await import(
      '$/utils/firebase.js'
    );
    registerWithEmailAndPassword.mockResolvedValue({
      accessToken: 'test-token',
    });
    const postSpy = vi
      .spyOn(apiClient, 'post')
      .mockRejectedValue({ response: { status: 429 } });

    render(
      <AppContext.Provider value={{ isLoggedIn: false, login: vi.fn() }}>
        <BrowserRouter>
          <SignUp />
        </BrowserRouter>
      </AppContext.Provider>,
    );

    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText('Confirm Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(
      await screen.findByText(/too many sign-up requests/i),
    ).toBeInTheDocument();
    postSpy.mockRestore();
  });
});
