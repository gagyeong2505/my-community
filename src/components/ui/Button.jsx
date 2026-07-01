/**
 * Button 컴포넌트
 * @param {string|ReactNode} children - 버튼 내용 [Required]
 * @param {function} onClick - 클릭 핸들러 [Optional]
 * @param {'primary'|'accent'|'outline'|'danger'} variant - 스타일 종류 [Optional, 기본값: 'primary']
 * @param {'sm'|'md'|'lg'} size - 크기 [Optional, 기본값: 'md']
 * @param {boolean} isDisabled - 비활성화 [Optional, 기본값: false]
 * @param {boolean} isFullWidth - 전체 너비 [Optional, 기본값: false]
 * @param {string} type - HTML 타입 [Optional, 기본값: 'button']
 *
 * Example usage:
 * <Button variant="accent" onClick={handleSubmit}>게시하기</Button>
 */
function Button({ children, onClick, variant = 'primary', size = 'md', isDisabled = false, isFullWidth = false, type = 'button' }) {
  const cls = [
    'btn',
    `btn-${variant}`,
    size !== 'md' ? `btn-${size}` : '',
    isFullWidth ? 'btn-full' : '',
  ].filter(Boolean).join(' ');

  return (
    <button type={type} onClick={onClick} disabled={isDisabled} className={cls}>
      {children}
    </button>
  );
}

export default Button;
