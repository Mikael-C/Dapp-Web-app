export async function signPayload(payload) {
  const message = JSON.stringify(payload);
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(message);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return `MOCKSIG_${hex}`;
  }

  return `MOCKSIG_${Array.from(message).map((c) => c.charCodeAt(0).toString(16)).join('')}`;
}

export function buildSigningPayload(request, userEmail) {
  return {
    request_id: request.id,
    user_id: request.user_id,
    resource_type: request.resource_type,
    resource_id: request.resource_id,
    requested_permission: request.requested_permission,
    created_at: request.created_at,
    sender: userEmail,
    nonce: `${request.id}-${Date.now()}`,
  };
}
