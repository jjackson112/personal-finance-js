// create transactions - array
let transactions = []

// create savings goals array
let savingsGoals = []

// create a unique ID counter - track next available ID
let nextTransactionId = 1

// create another unique ID counter for savings goals
let nextSavingsGoalId = 1

// track editing state - null for creating a new transaction + savings goals
let editingTransactionId = null
let editingSavingsGoalId = null

// pagination state
let currentPage = 1
const transactionsPerPage = 6
let totalPages = 0

// currency format - object, not a function
const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
})

// create the transaction 
function addTransaction(transaction) {
    // check if id exists or not
    const exists = transactions.some(item => item.id === transaction.id)

    // console.log("Transaction ID already exists", exists)

    if (!exists) {
        transactions.push(transaction)
        saveTransactions()
        return true
    }

    return false
}

// console.log(transactions.length) // to check some()

// edit + update the transaction
function editTransaction(id, updates) {
    // find transaction
    const selectedTransaction = transactions.find(item => item.id === id)

    if (selectedTransaction) {
        // update selected transaction - Object.assign replaces selectedTransaction.notes, etc
        Object.assign(selectedTransaction, updates)
        saveTransactions()
        return true
    } 

    return false
}

// editTransaction(1, {amount: 11.99, notes: "one stop shop groceries"})

console.log(transactions)

// reset form after editing a transaction
function resetTransactionForm() {
    form.reset()
    editingTransactionId = null
    formHeading.textContent = "Add Transaction"
    submitBtn.textContent = "Add Transaction"
    cancelEditBtn.classList.add("hidden")
}

// delete a transaction
function deleteTransaction(id) {
    const existingId = transactions.some(item => item.id === id)

    if (existingId) {
        transactions = transactions.filter(item => item.id !== id)
        console.log(`Transaction ${id} deleted.`)
    } else {
        console.log("This transaction does not exist.")
    }

    console.log(transactions)
}

// deleteTransaction()

// calculate total income
function totalIncome() {
    const income = transactions.filter(item => item.type === "income")

    const incomeTotal = income.reduce((sum, transaction) => {
        return sum + transaction.amount
    }, 0)

    return incomeTotal
}

// calculate total expenses
function totalExpenses() {
    const expenses = transactions.filter(item => item.type === "expense")

    const expensesTotal = expenses.reduce((sum, transaction) => {
        return sum + transaction.amount
    }, 0)

    return expensesTotal
}

// calculate balance
function calculateBalance() {
    const credit = totalIncome()
    const debit = totalExpenses()

    return credit - debit
}

// using the type property + format transaction amount to return signed amount as a string
function formatTransactionAmount(transaction) {
    // return a string with a signed amount
    const amount = transaction.amount
    
    if (transaction.type === "expense") {
        return `-${currencyFormatter.format(amount)}`
    } else {
        return `+${currencyFormatter.format(amount)}`
    }
}

// console.log(formatTransactionAmount(transactionSix))

// filter transactions by type + category
const filterTransactions = document.querySelector("#transaction-filter")
const sortTransactions = document.querySelector("#transaction-sorter")

function filterSortTransactionList () {
    const selectedType = filterTransactions.value
    const sortedType = sortTransactions.value

    // ternary operator instead of if/else statement
    const filtered = selectedType === "all"
        ? transactions
        : transactions.filter(item => item.type === selectedType)

    // spread operator - copies over existing array + creates a new one
    const sorted = [...filtered]

    console.log(filtered)

    // sort by newest, oldest, highest or lowest amount, etc.
    // const date = new Date() - reminder of JS built-in Date object
    // const timestamp = new Date().getTime()

    if (sortedType === "lowest") {
        sorted.sort((a, b) => a.amount - b.amount)

    } else if (sortedType === "highest") {
        sorted.sort((a, b) => b.amount - a.amount) 

    } else if (sortedType === "oldest") {
        sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    } else if (sortedType === "newest") {
        sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }

    pagination(sorted)
}

    const prevButton = document.querySelector("#prev")
    const nextButton = document.querySelector("#next")
    const pageLinks = document.querySelector("#page-links")
    const paginationText = document.createElement("p")
    
    prevButton.classList.add("bg-emerald-600", "text-white", "rounded-lg", "p-2")

    prevButton.addEventListener("click", function(e) {
        e.preventDefault()
        if (currentPage > 1) {
            currentPage--
            filterSortTransactionList()
        }
    })

    nextButton.classList.add("bg-emerald-600", "text-white", "rounded-lg", "p-2")

    nextButton.addEventListener("click", function(e) {
        e.preventDefault()

        if (currentPage < totalPages) {
            currentPage++
            filterSortTransactionList()
        }
    })

    paginationText.textContent = `Showing ${transactions.slice()} 0f `

function pagination(transactionsToPaginate) {
    totalPages = Math.ceil(transactionsToPaginate.length / transactionsPerPage)

    currentPage = Math.max(1, Math.min(currentPage, totalPages))
    
    prevButton.classList.toggle("opacity-50", currentPage <= 1)
    nextButton.classList.toggle("opacity-50", currentPage >= totalPages)

    const startIndex = (currentPage - 1) * transactionsPerPage
    const endIndex = startIndex + transactionsPerPage

    const paginatedTransactions = transactionsToPaginate.slice(startIndex, endIndex)
    
    pageLinks.textContent = ""

    for (let i = 1; i <= totalPages; i++) {
        const pageNumber = document.createElement("button")

        pageNumber.type = "button"
        pageNumber.textContent = i
        pageNumber.setAttribute("aria-label", `Go to page ${i}`)

        pageLinks.append(pageNumber)
        pageLinks.classList.add("flex", "items-center", "gap-2")

        pageNumber.addEventListener("click", function(e) {
            e.preventDefault()
            
            currentPage = i
            filterSortTransactionList()
        })

        if (i === currentPage) {
            pageNumber.classList.add("bg-emerald-700", "text-white", "px-3", "py-2")
            pageNumber.setAttribute("aria-current", "page")
        } else {
            pageNumber.classList.add(
                "border", 
                "border-gray-200",
                "text-gray-600",
                "hover:bg-emerald-50",
                "hover:text-emerald-700"
            )
        }
    }

    displayTransactions(paginatedTransactions)
}   

function displayTransactions(transactionsToDisplay) {
    // const transactionTitle = document.querySelector("#headings h2")
    const transactionList = document.querySelector("#transaction-list")
    
    // transactionTitle.style.color = "green"
    // transactionList.textContent = transactions[0].merchant

    // prevent duplicates
    transactionList.textContent = ""

    transactionsToDisplay.forEach((transaction) => {
        const singleTransaction = document.createElement("div")
        
        const transactionDetails = document.createElement("div")
        const merchantName = document.createElement("p")
        const transactionDate = document.createElement("p")
        const category = document.createElement("p")

        const transactionAmount = document.createElement("p")

        const transactionActions = document.createElement("div")
        const editButton = document.createElement("button")
        const deleteButton = document.createElement("button")

        // use classList property to add, remove, or toggle CSS classes
        singleTransaction.classList.add(
            "flex",
            "items-center",
            "justify-between",
            "gap-4",
            "p-4",
            "border-b",
            "border-gray-200",
            "text-gray-700",
            "hover:bg-gray-50"
        )

        transactionDetails.append(merchantName, transactionDate, category)
        transactionDetails.classList.add("flex", "flex-col", "gap-1", "flex-1", "min-w-0")

        merchantName.textContent = transaction.merchant
        merchantName.classList.add("font-semibold", "text-gray-800", "truncate")

        category.textContent = transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)
        category.classList.add("text-xs", "text-gray-500")

        transactionDate.textContent = transaction.date
        transactionDate.classList.add("text-sm", "text-gray-500")

        transactionAmount.textContent = formatTransactionAmount(transaction)
        transactionAmount.classList.add("font-semibold", "text-lg", "tabular-nums")

        transactionActions.append(editButton, deleteButton)
        transactionActions.classList.add("flex", "items-center", "gap-1")

        editButton.type = "button"
        editButton.innerHTML = `<i data-lucide="pen" class="w-4 h-4"></i>`
        editButton.setAttribute("aria-label", "Edit transaction")
        editButton.classList.add("text-gray-500", "hover:text-emerald-600", "hover:bg-emerald-50", "cursor-pointer", "p-2", "rounded-lg", "transition-colors", "duration-150")

        deleteButton.type = "button"
        deleteButton.innerHTML = `<i data-lucide="trash-2" class="w-4 h-4"></i>`
        deleteButton.setAttribute("aria-label", "Delete transaction")
        deleteButton.classList.add("text-gray-500", "hover:text-red-600", "hover:bg-red-50", "cursor-pointer", "p-2", "rounded-lg", "transition-colors", "duration-150")

        editButton.addEventListener("click", function() {
            editingTransactionId = transaction.id

            merchantInput.value = transaction.merchant
            dateInput.value = transaction.date
            amountInput.value = transaction.amount
            categoryInput.value = transaction.category
            accountInput.value = transaction.account
            notesInput.value = transaction.notes
            tagInput.value = transaction.tag

            if (transaction.type === "income") {
                incomeRadioBtn.checked = true
            } else {
                expenseRadioBtn.checked = true
            }

            formHeading.textContent = "Edit Transaction"
            submitBtn.textContent = "Save Transaction"
            cancelEditBtn.classList.remove("hidden")

        })

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id)
            filterSortTransactionList()
            saveTransactions()
            updateDashboard()
        })
        
        if (transaction.type === "income") {
            transactionAmount.classList.add("text-emerald-600")
        } else {
            transactionAmount.classList.add("text-red-600")
        }

        singleTransaction.append(transactionDetails, transactionAmount, transactionActions)
        transactionList.append(singleTransaction)

        console.log(transaction)
    })

    lucide.createIcons()
}

// add after added transactions - even though user hasn't changed dropdown selection
// reset page when changing the filter - reset currentPage to 1
filterTransactions.addEventListener("change", function() {
    currentPage = 1
    filterSortTransactionList()
})

sortTransactions.addEventListener("change", function() {
    currentPage = 1
    filterSortTransactionList()
})

// CSS animation for summary totals - parameters are (element - HTML, newValue - number)
function animateSummary(element, newValue) {
    // use classList to activate the animations
    element.classList.add("slide-out")

    element.addEventListener("transitionend", function(e) {
        // CSS animates 2 properties - transform + opacity, but JS callback should respond to only one
        // guard clause or an early return - less nested
        if  (e.propertyName !== "transform") return 

        element.textContent = currencyFormatter.format(newValue)
        element.classList.remove("slide-out")
    })
}

// update dashboard with dynamic summary cards
function updateDashboard() {
    const incomeSummary = document.querySelector("#income-summary")
    const expensesSummary = document.querySelector("#expenses-summary")
    const balanceSummary = document.querySelector("#balance-summary")

    animateSummary(incomeSummary, totalIncome()) 
    animateSummary(expensesSummary, totalExpenses())
    animateSummary(balanceSummary, calculateBalance())
}

// localStorage - save data
function saveTransactions() {
    const serializedTransactions = JSON.stringify(transactions)

    // store saved serialized data
    localStorage.setItem("transactions", serializedTransactions)

    // save nextTransactionId separately - unique Ids
    localStorage.setItem("nextTransactionId", nextTransactionId)
}

// localStorage - retrieve data
function loadTransactions() {
    const storedTransactions = localStorage.getItem("transactions")
    const storedNextId = localStorage.getItem("nextTransactionId")

    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions)
    }

    if (storedNextId) {
        nextTransactionId = Number(storedNextId)
    } else if (transactions.length > 0) {
        const transactionIds = transactions.map(transaction => transaction.id)

        // find highest Id with Math.max + spread operator
        const highestId = Math.max(...transactionIds)

        // update (restore) global counter - highestID not nextTransactionId++
        nextTransactionId = highestId + 1
    }
}

// submit adding a transaction form
const form = document.querySelector("#add-transaction-form")
const merchantInput = document.querySelector("#merchant")
const dateInput = document.querySelector("#date")
const amountInput = document.querySelector("#amount")
const categoryInput = document.querySelector("#category-dropdown")
const accountInput = document.querySelector("#account-dropdown")
const notesInput = document.querySelector("#notes")
const tagInput = document.querySelector("#tag")

const incomeRadioBtn = document.querySelector('input[name="type"][value="income"]')
const expenseRadioBtn = document.querySelector('input[name="type"][value="expense"]')

const formHeading = document.querySelector("#form-heading")
const submitBtn = document.querySelector("#submit-btn")
const cancelEditBtn = document.querySelector("#cancel-edit-btn")

// cancel edit btn event listener
cancelEditBtn.addEventListener("click", function() {
    resetTransactionForm()
})

form.addEventListener("submit", function(e) {
    e.preventDefault()
    const merchant = merchantInput.value
    const date = dateInput.value
    const amount = Number(amountInput.value)
    const category = categoryInput.value
    const account = accountInput.value
    const notes = notesInput.value
    const tag = tagInput.value

    // if user selects expense or income
    const typeInput = document.querySelector('input[name="type"]:checked')
    const type = typeInput.value

    // create new transaction object - use newly created variables
    const transaction = {
        merchant: merchant,
        date: date, 
        amount: amount,
        category: category,
        type: type,
        account: account,
        notes: notes,
        tag: tag
    }

    // console.log(transaction)
    // console.log(nextTransactionId)

    if (editingTransactionId === null) {
        // create a new object with a new ID with nextTransaction++
        const updatedTransaction = {
            id: nextTransactionId++,
            ...transaction
        }
        addTransaction(updatedTransaction)
    } else {
        editTransaction(editingTransactionId, transaction)
    }

    updateDashboard()
    filterSortTransactionList()
    resetTransactionForm()
})

// initialize app on page reload
    loadTransactions()
    updateDashboard()
    filterSortTransactionList()


// add a savings goal
function addSavingsGoal(savingsGoal) {
    const exists = savingsGoals.some(item => item.id === savingsGoal.id)

    if (!exists) {
        savingsGoals.push(savingsGoal)
        saveGoals()
        return true
    }

    return false
}

// edit a savings goal
function editSavingsGoal(id, updates) {
    const selectedGoal = savingsGoals.find(item => item.id === id)

    if (selectedGoal) {
        Object.assign(selectedGoal, updates)
        saveGoals()
        return true
    }

    return false
}

// reset form after editing a savings goal
function resetGoalForm() {
    goalForm.reset()
    editingSavingsGoalId = null
    saveGoalBtn.textContent = "Save goal"
    goalForm.classList.add("hidden")
    goalForm.classList.remove("flex", "flex-col")
}

// delete a savings goal
function deleteSavingsGoal(id) {
    const existingId = savingsGoals.some(item => item.id === id)

    if (existingId) {
        savingsGoals = savingsGoals.filter(item => item.id !== id)
        saveGoals()
        console.log(`Savings goal ${id} deleted.`)
    } else {
        console.log(`Savings goal doesn't exist.`)
    }

    console.log(savingsGoals)
}

// calculate progress
function findRemainingAmount(savingsGoal) {
    const remaining = savingsGoal.targetAmount - savingsGoal.savedAmount

    return Math.max(remaining, 0)
}

function findProgressPercentage(savingsGoal) {
    const percentage = (savingsGoal.savedAmount / savingsGoal.targetAmount) * 100

    return percentage
}

function displaySavingsGoals(savingsGoalstoDisplay) {
    const savingsGoalList = document.querySelector("#savings-goals-list")

    savingsGoalList.textContent = ""

    savingsGoalstoDisplay.forEach((savingsGoal) => {
        const singleGoal = document.createElement("div")
        const goalHeader = document.createElement("div")
        const goalActions = document.createElement("div")
        const goalName = document.createElement("h3")
        const editGoalBtn = document.createElement("button")
        const deleteGoalBtn = document.createElement("button")

        const amountRow = document.createElement("div")
        const targetAmount = document.createElement("p")
        const savedAmount = document.createElement("p")

        const targetDate = document.createElement("p")

        const remainingRow = document.createElement("div")
        const remainingAmount = document.createElement("p")
        const percentageProgress = document.createElement("p")

        goalHeader.classList.add("flex", "items-center", "justify-between")
        goalActions.classList.add("flex", "items-center", "gap-1")

        goalName.textContent = savingsGoal.goalName
        goalName.classList.add("text-emerald-700", "font-semibold", "text-lg")
        goalActions.append(editGoalBtn, deleteGoalBtn)
        goalHeader.append(goalName, goalActions)

        editGoalBtn.type = "button"
        editGoalBtn.innerHTML = `<i data-lucide="pen" class="w-4 h-4"></i>`
        editGoalBtn.setAttribute("aria-label", "Edit savings goal")
        editGoalBtn.classList.add("text-gray-500", "hover:text-emerald-600", "hover:bg-emerald-50", "cursor-pointer", "p-2", "rounded-lg", "transition-colors", "duration-150")

        deleteGoalBtn.type = "button"
        deleteGoalBtn.innerHTML = `<i data-lucide="trash-2" class="w-4 h-4"></i>`
        deleteGoalBtn.setAttribute("aria-label", "Delete savings goal")
        deleteGoalBtn.classList.add("text-gray-500", "hover:text-red-600", "hover:bg-red-50", "cursor-pointer", "p-2", "rounded-lg", "transition-colors", "duration-150")

        amountRow.classList.add("flex", "items-baseline", "gap-2", "flex-wrap")
        amountRow.append(savedAmount, targetAmount)

        savedAmount.textContent = `${currencyFormatter.format(savingsGoal.savedAmount)}`
        savedAmount.classList.add("text-emerald-700", "font-semibold", "text-2xl")
        targetAmount.classList.add("text-gray-500", "text-sm")
        targetAmount.textContent = `of ${currencyFormatter.format(savingsGoal.targetAmount)}`
        
        // progress bar for savings goals
        const progressBarContainer = document.createElement("div")
        const progressBarFill = document.createElement("div")

        progressBarContainer.classList.add("bg-gray-200", "w-full", "h-3", "border", "border-gray-300", "overflow-hidden", "rounded-full")

        progressBarFill.classList.add("bg-emerald-700", "h-full", "rounded-full")
        progressBarFill.style.width = `${Math.min(findProgressPercentage(savingsGoal), 100)}%`

        progressBarContainer.append(progressBarFill)
        
        remainingRow.classList.add("flex", "items-center", "justify-between")
        remainingRow.append(remainingAmount, percentageProgress)
        remainingAmount.textContent = `${currencyFormatter.format(findRemainingAmount(savingsGoal))} remaining`
        remainingAmount.classList.add("text-gray-500", "text-sm")
        percentageProgress.textContent = `${findProgressPercentage(savingsGoal).toFixed(1)}%`
        percentageProgress.classList.add("text-emerald-700", "text-sm", "font-medium")
        targetDate.textContent = savingsGoal.targetDate

        editGoalBtn.addEventListener("click", function() {
            editingSavingsGoalId = savingsGoal.id
            
            goalNameInput.value = savingsGoal.goalName
            targetAmountInput.value = savingsGoal.targetAmount
            savedAmountInput.value = savingsGoal.savedAmount
            targetDateInput.value = savingsGoal.targetDate

            goalForm.classList.remove("hidden")
            goalForm.classList.add("flex", "flex-col")

            saveGoalBtn.textContent = "Save changes"
        })

        deleteGoalBtn.addEventListener("click", function() {
            deleteSavingsGoal(savingsGoal.id)
            displaySavingsGoals(savingsGoals)
        })

        // Create contribution interface
        const contributionContainer = createContributionForm(savingsGoal)

        singleGoal.classList.add(
            "flex",
            "flex-col",
            "p-6",
            "gap-2",
            "bg-white",
            "rounded-lg",
            "border",
            "border-gray-200",
            "text-gray-700",
            "shadow-sm"
        )

        // append child elements to savings goal div
        singleGoal.append(goalHeader, amountRow, progressBarContainer, remainingRow, targetDate, contributionContainer)  
        
        // append singleGoal to savingsGoalList
        savingsGoalList.append(singleGoal)
    })

    lucide.createIcons()
}

// contribution btn + form
function createContributionForm(savingsGoal) {
    const contributionContainer = document.createElement("div")
    const contributionForm = document.createElement("form")
    const contributionBtn = document.createElement("button")
    const contributionInput = document.createElement("input")
    const contributionBtnActions = document.createElement("div")
    const saveContributionBtn = document.createElement("button")
    const cancelContributionBtn = document.createElement("button")

    contributionContainer.classList.add("mt-3", "pt-4", "border-t", "border-gray-200")

    contributionForm.classList.add("hidden", "mt-4", "space-y-3")

    contributionBtn.type = "button"
    contributionBtn.textContent = "Add Contribution"
    contributionBtn.classList.add("w-full", "border", "border-emerald-700", "text-emerald-700", "font-medium", "py-2", "px-4", "rounded-full", "hover:bg-emerald-50", "cursor-pointer")    
    
    contributionInput.type = "number"
    contributionInput.min = "0.01"
    contributionInput.step = "0.01"
    contributionInput.placeholder = "Enter amount"
    contributionInput.required = true  
    contributionInput.classList.add("w-full", "border", "border-gray-300", "rounded-full", "p-2")  
    
    contributionBtnActions.classList.add("flex", "gap-3", "flex-wrap")
    saveContributionBtn.type = "submit"
    saveContributionBtn.textContent = "Save contribution"
    saveContributionBtn.classList.add("bg-emerald-600", "text-white", "font-medium", "py-2", "px-4", "rounded-full") 
    
    cancelContributionBtn.type = "button"
    cancelContributionBtn.textContent = "Cancel"
    cancelContributionBtn.classList.add("border", "border-gray-300", "font-medium", "py-2", "px-4", "rounded-full")  
    
    contributionBtn.addEventListener("click", function() {
        contributionForm.classList.remove("hidden")
    })

    contributionForm.addEventListener("submit", function(e) {
        e.preventDefault()

        const contributionAmount = Number(contributionInput.value)
        const updatedSavedAmount = savingsGoal.savedAmount + contributionAmount

        editSavingsGoal(savingsGoal.id, {
            savedAmount: updatedSavedAmount
        })

        displaySavingsGoals(savingsGoals)

        console.log("Contribution goal saved", {updatedSavedAmount})
    })   

    cancelContributionBtn.addEventListener("click", function() {
        contributionForm.reset()
        contributionForm.classList.add("hidden")
    })

    contributionForm.classList.add("hidden")

    contributionContainer.append(contributionBtn, contributionForm)
    contributionBtnActions.append(saveContributionBtn, cancelContributionBtn)
    contributionForm.append(contributionInput, contributionBtnActions)

    return contributionContainer
}

// localStorage - save savings goals data
function saveGoals() {
    const serializedGoals = JSON.stringify(savingsGoals)

    localStorage.setItem("savingsGoals", serializedGoals)

    localStorage.setItem("nextSavingsGoalId", nextSavingsGoalId)
}

// localStorage - retrieve savings goals data
function loadGoals() {
    const storedGoals = localStorage.getItem("savingsGoals")
    const storedGoalId = localStorage.getItem("nextSavingsGoalId")

    if (storedGoals) {
        savingsGoals = JSON.parse(storedGoals)
    }

    // restore ID counter
    if (storedGoalId) {
        nextSavingsGoalId = Number(storedGoalId)
    } else if (savingsGoals.length > 0) {
        nextSavingsGoalId = Math.max(
            ...savingsGoals.map(goal => goal.id)
        ) + 1
    }
}

// submit the savings goal form
const goalForm = document.querySelector("#goal-form")
const goalNameInput = document.querySelector("#goal-name")
const targetAmountInput = document.querySelector("#target-amount")
const savedAmountInput = document.querySelector("#saved-amount")
const targetDateInput = document.querySelector("#target-date")

const addGoalBtn = document.querySelector("#add-goal-btn")
const cancelGoalBtn = document.querySelector("#cancel-goal-btn")
const saveGoalBtn = document.querySelector("#save-goal-btn")

addGoalBtn.addEventListener("click", function () {
    goalForm.classList.remove("hidden")
    goalForm.classList.add("flex", "flex-col")
})

cancelGoalBtn.addEventListener("click", function() {
    goalForm.classList.add("hidden")
    goalForm.classList.remove("flex", "flex-col")
})

goalForm.addEventListener("submit", function(e) {
    e.preventDefault()

    console.log("Goal is saved.")

    // form inputs for later savings goals form
    const goalName = goalNameInput.value
    const targetAmount = Number(targetAmountInput.value)
    const savedAmount = Number(savedAmountInput.value)
    const createdAt = new Date().toISOString()
    const targetDate = targetDateInput.value

    const savingsGoal = {
        goalName: goalName,
        targetAmount: targetAmount,
        savedAmount: savedAmount,
        createdAt: createdAt,
        targetDate: targetDate
    }

    // create a new object with a new ID with nextSavingsGoalId++
    if (editingSavingsGoalId === null) {
        const updatedGoal = {
            id: nextSavingsGoalId++,
            ...savingsGoal
        }
        addSavingsGoal(updatedGoal)
    } else {
        editSavingsGoal(editingSavingsGoalId, savingsGoal)
    }

    addSavingsGoal(savingsGoal)
    displaySavingsGoals(savingsGoals)
    resetGoalForm()
})

// initialize goals on page reload
    loadGoals()
    displaySavingsGoals(savingsGoals)