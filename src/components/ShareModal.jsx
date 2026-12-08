import { useState } from 'react'
import { Check, Copy, Link2, RefreshCw, Trash2, UserPlus, Users, X } from 'lucide-react'
import {
  addCollaboratorByEmail,
  removeCollaborator,
  removePendingInvite,
  updateShareSettings,
} from '../services/tripService'

const ShareModal = ({ isOpen, onClose, trip, currentUser }) => {
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('editor')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)

  if (!isOpen || !trip) return null

  const isOwner = currentUser?.uid === trip.ownerId
  const shareUrl = `${window.location.origin}/trip/${trip.id}?share=${trip.shareToken}`

  const collaboratorsList = (trip.collaborators || []).map((uid) => {
    const profile = trip.collaboratorProfiles?.[uid] || {}
    return {
      uid,
      email: profile.email || (uid === trip.ownerId ? trip.ownerEmail : ''),
      displayName:
        profile.displayName || (uid === trip.ownerId ? trip.ownerName : 'Collaborator'),
      photoURL: profile.photoURL || null,
      role: trip.collaboratorRoles?.[uid] || (uid === trip.ownerId ? 'owner' : 'editor'),
    }
  })

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setFeedback({ type: 'error', text: 'Could not copy link automatically. Copy from the input.' })
    }
  }

  const handleInvite = async (e) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setBusy(true)
    setFeedback(null)
    try {
      const result = await addCollaboratorByEmail(trip.id, inviteEmail, inviteRole)
      setInviteEmail('')
      setFeedback({
        type: 'success',
        text:
          result.status === 'added'
            ? `${result.email} added as ${result.role}.`
            : `Invite saved for ${result.email}. They will get access when they sign in.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleTogglePublicLink = async () => {
    setBusy(true)
    try {
      await updateShareSettings(trip.id, {
        isPublicLinkEnabled: !trip.isPublicLinkEnabled,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleShareRoleChange = async (role) => {
    setBusy(true)
    try {
      await updateShareSettings(trip.id, { shareLinkRole: role })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleRegenerateToken = async () => {
    setBusy(true)
    try {
      await updateShareSettings(trip.id, { regenerateToken: true })
      setFeedback({ type: 'success', text: 'Generated a new live share link.' })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleRemoveCollaborator = async (targetUid) => {
    setBusy(true)
    try {
      await removeCollaborator(trip.id, targetUid)
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleRemoveInvite = async (email) => {
    setBusy(true)
    try {
      await removePendingInvite(trip.id, email)
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-primary-600" />
            <div>
              <h2 className="text-lg font-bold text-gray-900">Share & Collaborate</h2>
              <p className="text-xs text-gray-500">{trip.destination}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {feedback && (
            <div
              className={`p-3 rounded-lg text-sm ${
                feedback.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Live Share Link */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Link2 className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-semibold text-gray-900">Live Collaboration Link</span>
              </div>
              {isOwner && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleTogglePublicLink}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    trip.isPublicLinkEnabled
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  {trip.isPublicLinkEnabled ? 'Enabled' : 'Disabled'}
                </button>
              )}
            </div>

            {trip.isPublicLinkEnabled ? (
              <>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-700 select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="flex items-center space-x-1 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {isOwner && (
                  <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
                    <div className="flex items-center space-x-2">
                      <span>People with link can:</span>
                      <select
                        value={trip.shareLinkRole || 'editor'}
                        disabled={busy}
                        onChange={(e) => handleShareRoleChange(e.target.value)}
                        className="bg-white border border-gray-300 rounded px-2 py-1 text-xs font-medium"
                      >
                        <option value="editor">View & Edit</option>
                        <option value="viewer">View Only</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRegenerateToken}
                      className="flex items-center space-x-1 text-gray-500 hover:text-gray-800"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reset link</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-gray-500">
                Public link sharing is turned off. Only invited collaborators can open this trip.
              </p>
            )}
          </div>

          {/* Invite by Email */}
          {isOwner && (
            <form onSubmit={handleInvite} className="space-y-2">
              <label className="block text-sm font-semibold text-gray-900">
                Invite Friends or Family
              </label>
              <div className="flex space-x-2">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="px-2.5 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center space-x-1 px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Invite</span>
                </button>
              </div>
            </form>
          )}

          {/* Active Collaborators */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-gray-900">
              Collaborators ({collaboratorsList.length})
            </h3>
            <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
              {collaboratorsList.map((member) => (
                <div
                  key={member.uid}
                  className="flex items-center justify-between px-3.5 py-2.5 bg-white"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    {member.photoURL ? (
                      <img
                        src={member.photoURL}
                        alt={member.displayName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                        {(member.displayName || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {member.displayName}
                        {member.uid === currentUser?.uid && (
                          <span className="text-xs text-gray-400 ml-1">(you)</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-700 capitalize">
                      {member.role}
                    </span>
                    {isOwner && member.uid !== trip.ownerId && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRemoveCollaborator(member.uid)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded"
                        title="Remove collaborator"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Invites */}
          {trip.pendingInvites?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Pending Email Invites
              </h3>
              <div className="space-y-1.5">
                {trip.pendingInvites.map((email) => (
                  <div
                    key={email}
                    className="flex items-center justify-between px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg text-xs"
                  >
                    <span className="text-amber-900">{email}</span>
                    <div className="flex items-center space-x-2">
                      <span className="capitalize text-amber-700">
                        {trip.pendingInviteRoles?.[email] || 'editor'}
                      </span>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => handleRemoveInvite(email)}
                          className="text-amber-700 hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ShareModal
