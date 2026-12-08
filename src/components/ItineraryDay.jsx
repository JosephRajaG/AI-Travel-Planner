import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react'

const EMPTY_ACTIVITY = {
  name: '',
  description: '',
  location: '',
  duration: '2 hours',
  cost: 0,
  rating: '4.5',
  tips: '',
}

const recalculateDayCost = (dayObj) => {
  const slots = ['morning', 'afternoon', 'evening']
  let total = 0
  slots.forEach((slot) => {
    ;(dayObj[slot] || []).forEach((act) => {
      total += Number(act.cost) || 0
    })
  })
  return total > 0 ? total : dayObj.estimatedCost || 0
}

const ItineraryDay = ({
  day,
  dayNumber,
  delay = 0,
  currencySymbol = '$',
  editable = false,
  onUpdateDay,
}) => {
  const [isExpanded, setIsExpanded] = useState(dayNumber === 1)
  const [editingHeader, setEditingHeader] = useState(false)
  const [themeDraft, setThemeDraft] = useState(day.theme || '')
  const [notesDraft, setNotesDraft] = useState(day.notes || '')
  const [addingSlot, setAddingSlot] = useState(null)
  const [editingTarget, setEditingTarget] = useState(null) // { slot, index }
  const [activityDraft, setActivityDraft] = useState(EMPTY_ACTIVITY)

  const timeSlots = ['morning', 'afternoon', 'evening']

  const getTimeIcon = (time) => {
    switch (time) {
      case 'morning':
        return 'Morning'
      case 'afternoon':
        return 'Afternoon'
      case 'evening':
        return 'Evening'
      default:
        return 'Night'
    }
  }

  const commitDayUpdate = (nextDay) => {
    if (!onUpdateDay) return
    onUpdateDay(dayNumber - 1, {
      ...nextDay,
      estimatedCost: recalculateDayCost(nextDay),
    })
  }

  const handleSaveHeader = () => {
    commitDayUpdate({
      ...day,
      theme: themeDraft.trim() || day.theme,
      notes: notesDraft,
    })
    setEditingHeader(false)
  }

  const startAddActivity = (slot) => {
    setEditingTarget(null)
    setAddingSlot(slot)
    setActivityDraft({ ...EMPTY_ACTIVITY })
  }

  const startEditActivity = (slot, index, activity) => {
    setAddingSlot(null)
    setEditingTarget({ slot, index })
    setActivityDraft({
      name: activity.name || '',
      description: activity.description || '',
      location: activity.location || '',
      duration: activity.duration || '2 hours',
      cost: activity.cost || 0,
      rating: activity.rating || '4.5',
      tips: activity.tips || '',
    })
  }

  const handleSaveActivity = (slot) => {
    if (!activityDraft.name.trim()) return
    const existing = [...(day[slot] || [])]
    const formatted = {
      ...activityDraft,
      name: activityDraft.name.trim(),
      cost: Number(activityDraft.cost) || 0,
    }

    if (editingTarget && editingTarget.slot === slot) {
      existing[editingTarget.index] = formatted
    } else {
      existing.push(formatted)
    }

    commitDayUpdate({
      ...day,
      [slot]: existing,
    })

    setAddingSlot(null)
    setEditingTarget(null)
    setActivityDraft(EMPTY_ACTIVITY)
  }

  const handleDeleteActivity = (slot, index) => {
    const existing = [...(day[slot] || [])]
    existing.splice(index, 1)
    commitDayUpdate({
      ...day,
      [slot]: existing,
    })
  }

  const renderActivityForm = (slot) => (
    <div className="bg-white border-2 border-primary-200 rounded-lg p-4 space-y-3 mt-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Activity name *"
          value={activityDraft.name}
          onChange={(e) => setActivityDraft({ ...activityDraft, name: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Location"
          value={activityDraft.location}
          onChange={(e) => setActivityDraft({ ...activityDraft, location: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
      </div>
      <textarea
        rows={2}
        placeholder="Description"
        value={activityDraft.description}
        onChange={(e) => setActivityDraft({ ...activityDraft, description: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
      />
      <div className="grid grid-cols-3 gap-3">
        <input
          type="text"
          placeholder="Duration (e.g. 2 hours)"
          value={activityDraft.duration}
          onChange={(e) => setActivityDraft({ ...activityDraft, duration: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="number"
          min={0}
          placeholder={`Cost (${currencySymbol})`}
          value={activityDraft.cost}
          onChange={(e) => setActivityDraft({ ...activityDraft, cost: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Tip"
          value={activityDraft.tips}
          onChange={(e) => setActivityDraft({ ...activityDraft, tips: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <button
          type="button"
          onClick={() => {
            setAddingSlot(null)
            setEditingTarget(null)
          }}
          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>
        <button
          type="button"
          onClick={() => handleSaveActivity(slot)}
          className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Save Activity</span>
        </button>
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className="card"
    >
      {/* Day Header */}
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-4">
          <div className="bg-primary-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-semibold flex-shrink-0">
            {dayNumber}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Day {dayNumber}</h3>
            <p className="text-gray-600">{day.theme || 'Explore & Discover'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="flex items-center text-green-600 font-semibold">
              {currencySymbol}
              {day.estimatedCost || 0}
            </div>
            <div className="text-sm text-gray-500">estimated cost</div>
          </div>
          <span className="text-gray-400 text-xl">{isExpanded ? '−' : '+'}</span>
        </div>
      </div>

      {/* Day Content */}
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 space-y-6"
        >
          {editable && (
            <div className="flex justify-end">
              {!editingHeader ? (
                <button
                  type="button"
                  onClick={() => {
                    setThemeDraft(day.theme || '')
                    setNotesDraft(day.notes || '')
                    setEditingHeader(true)
                  }}
                  className="inline-flex items-center space-x-1 text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Day Theme & Notes</span>
                </button>
              ) : (
                <div className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
                  <input
                    type="text"
                    value={themeDraft}
                    onChange={(e) => setThemeDraft(e.target.value)}
                    placeholder="Day theme"
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  />
                  <textarea
                    rows={2}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Day notes"
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditingHeader(false)}
                      className="px-3 py-1 text-xs border border-gray-300 rounded text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveHeader}
                      className="px-3 py-1 text-xs bg-primary-600 text-white rounded"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {timeSlots.map((timeSlot) => {
            const activities = day[timeSlot] || []
            if (!activities.length && !editable) return null

            return (
              <div key={timeSlot} className="border-l-4 border-primary-200 pl-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getTimeIcon(timeSlot)}</span>
                    <h4 className="text-lg font-semibold text-gray-900 capitalize">
                      {timeSlot}
                    </h4>
                  </div>
                  {editable && (
                    <button
                      type="button"
                      onClick={() => startAddActivity(timeSlot)}
                      className="inline-flex items-center space-x-1 text-xs font-medium text-primary-600 hover:text-primary-700 px-2 py-1 rounded hover:bg-primary-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {activities.map((activity, index) => {
                    const isEditingThis =
                      editingTarget?.slot === timeSlot && editingTarget?.index === index
                    if (isEditingThis) {
                      return <div key={index}>{renderActivityForm(timeSlot)}</div>
                    }

                    return (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-semibold text-gray-900">{activity.name}</h5>
                          <div className="flex items-center space-x-2">
                            {activity.rating && (
                              <div className="flex items-center text-yellow-600 font-medium">
                                <span className="text-sm ml-1">Rating: {activity.rating}</span>
                              </div>
                            )}
                            {editable && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditActivity(timeSlot, index, activity)}
                                  className="p-1 text-gray-400 hover:text-primary-600"
                                  title="Edit activity"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteActivity(timeSlot, index)}
                                  className="p-1 text-gray-400 hover:text-red-600"
                                  title="Delete activity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <p className="text-gray-600 text-sm mb-3">{activity.description}</p>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                          {activity.duration && (
                            <div className="flex items-center">{activity.duration}</div>
                          )}
                          {activity.location && (
                            <div className="flex items-center">{activity.location}</div>
                          )}
                          {activity.cost !== undefined && activity.cost !== null && (
                            <div className="flex items-center text-green-600 font-medium">
                              {currencySymbol}
                              {activity.cost}
                            </div>
                          )}
                        </div>

                        {activity.tips && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm text-blue-800">
                              <span className="font-medium">Tip:</span> {activity.tips}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {addingSlot === timeSlot && renderActivityForm(timeSlot)}
              </div>
            )
          })}

          {day.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h5 className="font-semibold text-yellow-800 mb-2">Day Notes</h5>
              <p className="text-yellow-700 text-sm">{day.notes}</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

export default ItineraryDay
