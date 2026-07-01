/**
 * Input / Textarea 컴포넌트
 * @param {string} label - 라벨 텍스트 [Optional]
 * @param {string} value - 입력값 [Required]
 * @param {function} onChange - 변경 핸들러 [Required]
 * @param {string} placeholder - 플레이스홀더 [Optional]
 * @param {boolean} isMultiline - 텍스트에어리어 여부 [Optional, 기본값: false]
 * @param {string} type - input 타입 [Optional, 기본값: 'text']
 * @param {number} rows - textarea 줄 수 [Optional, 기본값: 5]
 * @param {boolean} isRequired - 필수 여부 [Optional, 기본값: false]
 *
 * Example usage:
 * <Input label="이메일" value={email} onChange={e => setEmail(e.target.value)} type="email" />
 */
function Input({ label, value, onChange, placeholder, isMultiline = false, type = 'text', rows = 5, isRequired = false }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}{isRequired && <span style={{ color: 'var(--color-accent)', marginLeft: 2 }}>*</span>}
        </label>
      )}
      {isMultiline ? (
        <textarea
          className="input textarea"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <input
          className="input"
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

export default Input;
