// src/components/Button.jsx

const Button = ({ children, onClick, type = 'button', variant = 'primary', style }) => {
  const baseStyle = {
    padding: '12px 20px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
    ...style
  };

  const variants = {
    primary: {
      backgroundColor: 'var(--tg-theme-button-color, #2481cc)',
      color: 'var(--tg-theme-button-text-color, #ffffff)',
    },
    danger: {
      backgroundColor: '#e53935',
      color: '#ffffff',
    }
  };

  return (
    <button type={type} onClick={onClick} style={{ ...baseStyle, ...variants[variant] }}>
      {children}
    </button>
  );
};

export default Button;