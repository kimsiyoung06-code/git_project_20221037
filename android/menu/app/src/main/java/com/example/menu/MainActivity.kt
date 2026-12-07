package com.example.menu

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Menu
import android.view.MenuInflater
import android.view.MenuItem
import android.view.View
import android.widget.Button
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import kotlin.math.roundToInt

class MainActivity : AppCompatActivity(), View.OnClickListener {

    lateinit var ivObjA: ImageView
    lateinit var ivObjB: ImageView
    lateinit var ivObjOp: ImageView
    lateinit var ivObjResult: ImageView
    lateinit var ivObjResult0: ImageView
    lateinit var btnReset: Button

    val number = intArrayOf(
        R.drawable.num0, R.drawable.num1, R.drawable.num2, R.drawable.num3,
        R.drawable.num4, R.drawable.num5, R.drawable.num6, R.drawable.num7,
        R.drawable.num8, R.drawable.num9
    )

    val btnNumber = intArrayOf(
        R.drawable.btn0, R.drawable.btn1, R.drawable.btn2, R.drawable.btn3,
        R.drawable.btn4, R.drawable.btn5, R.drawable.btn6, R.drawable.btn7,
        R.drawable.btn8, R.drawable.btn9
    )

    val buttonChoice = intArrayOf(
        R.id.buttonChoice1, R.id.buttonChoice2, R.id.buttonChoice3
    )

    var btnObjChoice: Array<ImageButton?> = arrayOfNulls(3)
    var operator = "+"
    var question = 0
    var select: Int = 0
    private var isTransitioning = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        ivObjA = findViewById(R.id.imageViewA)
        ivObjB = findViewById(R.id.imageViewB)
        ivObjOp = findViewById(R.id.imageViewOp)
        ivObjResult0 = findViewById(R.id.imageViewResult0)
        ivObjResult = findViewById(R.id.imageViewResult)
        btnReset = findViewById(R.id.buttonReset)

        for (i in 0..2) {
            btnObjChoice[i] = findViewById(buttonChoice[i])
            btnObjChoice[i]?.setOnClickListener(this)
        }

        btnReset.setOnClickListener {
            isTransitioning = false
            calculate(operator)
            Toast.makeText(applicationContext, "리셋되었습니다", Toast.LENGTH_SHORT).show()
        }

        calculate("+")
    }

    fun calculate(op: String) {
        operator = op
        var partA = (Math.random() * 9).roundToInt()
        var partB = (Math.random() * 9).roundToInt()
        var result = 0

        when (operator) {
            "+" -> {
                result = partA + partB
                ivObjOp.setImageResource(R.drawable.op1)
            }
            "-" -> {
                result = partA - partB
                ivObjOp.setImageResource(R.drawable.op2)
            }
            "*" -> {
                result = partA * partB
                ivObjOp.setImageResource(R.drawable.op3)
            }
            "%" -> {
                if (partA == 0) partA = 1
                if (partB == 0) partB = 1
                if (partA < partB) {
                    val swap = partB
                    partB = partA
                    partA = swap
                }
                result = partA % partB
                ivObjOp.setImageResource(R.drawable.op4)
            }
        }

        question = partB

        var wrongAnswer1 = partB - 1
        if (wrongAnswer1 < 0) wrongAnswer1 = 9
        var wrongAnswer2 = partB + 1
        if (wrongAnswer2 > 9) wrongAnswer2 = 0

        ivObjA.setImageResource(number[partA])
        ivObjB.setImageResource(R.drawable.op6)
        ivObjResult0.visibility = View.VISIBLE

        if (result < 0) {
            ivObjResult0.setImageResource(R.drawable.op2)
        } else if (result < 10) {
            ivObjResult0.visibility = View.GONE
        } else {
            ivObjResult0.setImageResource(number[result / 10])
        }

        if (result < 0) {
            ivObjResult.setImageResource(number[(result * -1) % 10])
        } else {
            ivObjResult.setImageResource(number[result % 10])
        }

        val index = (Math.random() * 3).toInt()
        var index2 = index + 1
        if (index2 == 3) index2 = 0
        var index3 = index2 + 1
        if (index3 == 3) index3 = 0
        select = index

        btnObjChoice[index]?.setImageResource(btnNumber[partB])
        btnObjChoice[index2]?.setImageResource(btnNumber[wrongAnswer1])
        btnObjChoice[index3]?.setImageResource(btnNumber[wrongAnswer2])
    }

    override fun onClick(view: View) {
        if (isTransitioning) return

        val clickedIndex = when (view.id) {
            R.id.buttonChoice1 -> 0
            R.id.buttonChoice2 -> 1
            R.id.buttonChoice3 -> 2
            else -> return
        }

        if (clickedIndex == select) {
            isTransitioning = true
            ivObjB.setImageResource(number[question])
            Toast.makeText(applicationContext, "맞았습니다", Toast.LENGTH_SHORT).show()
            Handler(Looper.getMainLooper()).postDelayed({
                calculate(operator)
                isTransitioning = false
            }, 400)
        } else {
            Toast.makeText(applicationContext, "틀렸습니다", Toast.LENGTH_SHORT).show()
            calculate(operator)
        }
    }

    override fun onCreateOptionsMenu(menu: Menu?): Boolean {
        val inflater: MenuInflater = menuInflater
        inflater.inflate(R.menu.menu, menu)
        return super.onCreateOptionsMenu(menu)
    }

    override fun onOptionsItemSelected(item: MenuItem): Boolean {
        return when (item.itemId) {
            R.id.item01 -> {
                calculate("+")
                true
            }
            R.id.item02 -> {
                calculate("-")
                true
            }
            R.id.item03 -> {
                calculate("*")
                true
            }
            R.id.item04 -> {
                calculate("%")
                true
            }
            else -> super.onOptionsItemSelected(item)
        }
    }
}