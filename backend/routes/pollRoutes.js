
const express = require('express')
const router = express.Router()

const Poll = require('../models/Poll')

// Create a new poll
router.post('/create', async (req, res) => {
  try {
    const { question, options } = req.body

    if (!question || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        message: 'Enter a question and at least two options'
      })
    }

    const formattedOptions = options.map(option => ({
      text: option,
      votes: 0
    }))

    const newPoll = new Poll({
      question,
      options: formattedOptions
    })

    await newPoll.save()

    res.status(201).json({
      message: 'Poll created successfully!',
      poll: newPoll
    })

  } catch (error) {
    res.status(500).json({
      message: 'Error creating poll',
      error: error.message
    })
  }
})

// Get all polls
router.get('/', async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 })
    res.json(polls)
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching polls'
    })
  }
})

// Vote for a poll option
router.post('/:pollId/vote', async (req, res) => {
  try {
    const { pollId } = req.params
    const { optionId } = req.body

    const poll = await Poll.findById(pollId)

    if (!poll) {
      return res.status(404).json({
        message: 'Poll not found'
      })
    }

    const option = poll.options.id(optionId)

    if (!option) {
      return res.status(404).json({
        message: 'Option not found'
      })
    }

    // Increase vote count
    option.votes += 1

    await poll.save()

    // Send real-time update
    const io = req.app.get('io')
    io.emit('pollUpdated', poll)

    res.json({
      message: 'Vote submitted successfully!',
      poll
    })

  } catch (error) {
    res.status(500).json({
      message: 'Error submitting vote',
      error: error.message
    })
  }
})


module.exports = router
